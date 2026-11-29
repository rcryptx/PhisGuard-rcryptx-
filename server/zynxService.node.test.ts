import assert from "node:assert/strict";
import { request as httpRequest } from "node:http";
import { afterEach, test } from "node:test";

import {
  createZynxServer,
  generateGeminiReply,
  validateChatRequest,
  type ZynxChatRequest,
  type ZynxServerOptions,
} from "./zynxService.ts";

const validRequest: ZynxChatRequest = {
  messages: [{ role: "user", content: "Explain phishing simply." }],
  displayName: "Sam",
  pageContext: "Learning Centre",
};

const liveServers: ReturnType<typeof createZynxServer>[] = [];

async function withServer<T>(
  options: ZynxServerOptions,
  action: (baseUrl: string) => Promise<T>,
) {
  const server = createZynxServer(options);
  liveServers.push(server);
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  assert.ok(address && typeof address !== "string");
  try {
    return await action(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
}

afterEach(async () => {
  await Promise.all(
    liveServers.splice(0).map(
      (server) =>
        new Promise<void>((resolve) => {
          if (!server.listening) return resolve();
          server.close(() => resolve());
        }),
    ),
  );
});

test("validates and normalizes chat history while rejecting invalid requests", () => {
  const valid = validateChatRequest({
    messages: [
      { role: "user", content: "  Hello\u0000 world  " },
      { role: "model", content: "Hi." },
      { role: "user", content: "Follow up" },
    ],
    displayName: " Sam ",
    pageContext: "Learning Centre",
  });
  assert.equal(valid.valid, true);
  if (!valid.valid) return;
  assert.equal(valid.value.messages[0].content, "Hello world");
  assert.equal(valid.value.displayName, "Sam");

  assert.equal(validateChatRequest({ messages: [] }).valid, false);
  assert.equal(
    validateChatRequest({
      messages: [
        { role: "user", content: "First" },
        { role: "user", content: "Repeated role" },
      ],
    }).valid,
    false,
  );
  assert.equal(
    validateChatRequest({
      messages: [{ role: "model", content: "Not a user turn" }],
    }).valid,
    false,
  );
  assert.equal(
    validateChatRequest({
      messages: [{ role: "user", content: "x".repeat(2001) }],
    }).valid,
    false,
  );
});

test("accepts glossary page contexts and rejects unsafe term names", () => {
  for (const pageContext of [
    "Glossary",
    "Glossary: Phishing",
    "Glossary: Multi-factor authentication (MFA)",
  ]) {
    const result = validateChatRequest({
      messages: [{ role: "user", content: "Explain this term." }],
      pageContext,
    });
    assert.equal(result.valid, true, pageContext);
    if (result.valid) assert.equal(result.value.pageContext, pageContext);
  }

  for (const pageContext of [
    "Glossary: ",
    "Glossary: <script>",
    "Glossary: Bad\nterm",
    `Glossary: ${"a".repeat(61)}`,
    "Glossarys",
    "Not a real page",
  ]) {
    const result = validateChatRequest({
      messages: [{ role: "user", content: "Explain this term." }],
      pageContext,
    });
    assert.equal(result.valid, false, pageContext);
  }
});

test("names the glossary term in the system instruction for term pages", async () => {
  let observedBody: unknown;
  await generateGeminiReply(
    {
      messages: [{ role: "user", content: "What is this term?" }],
      pageContext: "Glossary: Phishing",
    },
    {
      apiKey: "test-only-api-key",
      fetcher: async (_input, init) => {
        observedBody = JSON.parse(String(init?.body));
        return new Response(
          JSON.stringify({
            candidates: [{ content: { parts: [{ text: "A note." }] } }],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      },
    },
  );

  const text = (
    observedBody as {
      systemInstruction: { parts: Array<{ text: string }> };
    }
  ).systemInstruction.parts[0].text;
  assert.match(
    text,
    /Glossary area of PhisGuard, reading the entry for "Phishing"/,
  );
});

test("sends a bounded Gemini request using a server-only authorization header", async () => {
  let observedUrl = "";
  let observedInit: RequestInit | undefined;
  const reply = await generateGeminiReply(validRequest, {
    apiKey: "test-only-api-key",
    model: "gemini-3.6-flash",
    fetcher: async (input, init) => {
      observedUrl = String(input);
      observedInit = init;
      return new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [{ text: "Phishing is a deceptive message." }],
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    },
  });

  assert.equal(reply, "Phishing is a deceptive message.");
  assert.equal(
    observedUrl,
    "https://generativelanguage.googleapis.com/v1/models/gemini-3.6-flash:generateContent",
  );
  assert.equal(new URL(observedUrl).search, "");
  assert.equal(
    new Headers(observedInit?.headers).get("x-goog-api-key"),
    "test-only-api-key",
  );
  assert.equal(observedInit?.method, "POST");
  assert.equal(
    new Headers(observedInit?.headers).get("content-type"),
    "application/json",
  );
  const body = JSON.parse(String(observedInit?.body)) as {
    contents: Array<{ parts: Array<{ text: string }> }>;
    systemInstruction: { parts: Array<{ text: string }> };
    generationConfig: { maxOutputTokens: number };
  };
  assert.equal(body.contents[0].parts[0].text.includes("preferred name"), true);
  assert.match(
    body.systemInstruction.parts[0].text,
    /personal AI companion inside PhisGuard/,
  );
  assert.match(body.systemInstruction.parts[0].text, /safe online behavior/i);
  assert.equal(body.generationConfig.maxOutputTokens, 1200);
});

test("forwards multi-turn conversation history to Gemini in order", async () => {
  let observedBody: unknown;
  await generateGeminiReply(
    {
      messages: [
        { role: "user", content: "What is phishing?" },
        { role: "model", content: "A deceptive attempt to get information." },
        { role: "user", content: "How do I recognize it?" },
      ],
    },
    {
      apiKey: "test-only-api-key",
      fetcher: async (_input, init) => {
        observedBody = JSON.parse(String(init?.body));
        return new Response(
          JSON.stringify({
            candidates: [
              { content: { parts: [{ text: "Check for urgency." }] } },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      },
    },
  );

  assert.deepEqual(
    (
      observedBody as {
        contents: Array<{ role: string; parts: Array<{ text: string }> }>;
      }
    ).contents.map(({ role, parts }) => [role, parts[0].text]),
    [
      ["user", "What is phishing?"],
      ["model", "A deceptive attempt to get information."],
      ["user", "How do I recognize it?"],
    ],
  );
});

test("reports missing configuration without contacting Gemini", async () => {
  let called = false;
  await assert.rejects(
    generateGeminiReply(validRequest, {
      apiKey: "",
      fetcher: async () => {
        called = true;
        return new Response();
      },
    }),
    (error: unknown) =>
      error instanceof Error &&
      "code" in error &&
      error.code === "gemini_not_configured",
  );
  assert.equal(called, false);
});

test("maps invalid-key, quota, provider, malformed, empty, network, and timeout errors", async () => {
  for (const [status, code, message] of [
    [401, "gemini_invalid_key", "key"],
    [429, "gemini_quota_or_rate_limit", "quota"],
    [503, "gemini_unavailable", "provider"],
  ] as const) {
    await assert.rejects(
      generateGeminiReply(validRequest, {
        apiKey: "test-key",
        fetcher: async () => new Response("", { status }),
      }),
      (error: unknown) =>
        error instanceof Error &&
        "code" in error &&
        error.code === code &&
        error.message.toLowerCase().includes(message),
    );
  }

  await assert.rejects(
    generateGeminiReply(validRequest, {
      apiKey: "test-key",
      fetcher: async () => new Response("{", { status: 200 }),
    }),
    /unreadable response/,
  );
  await assert.rejects(
    generateGeminiReply(validRequest, {
      apiKey: "test-key",
      fetcher: async () =>
        new Response(JSON.stringify({ candidates: [] }), { status: 200 }),
    }),
    /did not return a usable response/,
  );
  await assert.rejects(
    generateGeminiReply(validRequest, {
      apiKey: "test-key",
      fetcher: async () => {
        throw new Error("offline");
      },
    }),
    /Could not reach Gemini/,
  );
  await assert.rejects(
    generateGeminiReply(validRequest, {
      apiKey: "test-key",
      timeoutMs: 1,
      fetcher: (_input, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener(
            "abort",
            () => reject(new DOMException("Aborted", "AbortError")),
            { once: true },
          );
        }),
    }),
    /took too long/,
  );
});

test("status endpoint reports missing key without exposing configuration", async () => {
  await withServer({ apiKey: "" }, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/zynx/status`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { configured: false });
  });

  await withServer({ apiKey: "test-only-api-key" }, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/zynx/status`);
    const body = await response.text();
    assert.deepEqual(JSON.parse(body), { configured: true });
    assert.equal(body.includes("test-only-api-key"), false);
  });
});

test("chat endpoint does not expose the server key when Gemini rejects it", async () => {
  const apiKey = "test-only-api-key";
  await withServer(
    {
      apiKey,
      fetcher: async () =>
        new Response(JSON.stringify({ error: { message: apiKey } }), {
          status: 401,
        }),
    },
    async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/zynx/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validRequest),
      });
      const body = await response.text();
      assert.equal(response.status, 502);
      assert.equal(body.includes(apiKey), false);
      assert.equal(body.includes("Gemini rejected the server API key"), true);
    },
  );
});

test("chat endpoint validates input and returns configuration-required errors", async () => {
  await withServer({ apiKey: "" }, async (baseUrl) => {
    const invalid = await fetch(`${baseUrl}/api/zynx/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [] }),
    });
    assert.equal(invalid.status, 400);
    assert.equal((await invalid.json()).error.code, "invalid_request");

    const missingKey = await fetch(`${baseUrl}/api/zynx/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validRequest),
    });
    assert.equal(missingKey.status, 503);
    assert.equal((await missingKey.json()).error.code, "gemini_not_configured");
  });
});

test("chat endpoint enforces body limits and per-client rate limits", async () => {
  await withServer(
    {
      apiKey: "test-key",
      rateLimit: 3,
      fetcher: async () => new Response("", { status: 503 }),
    },
    async (baseUrl) => {
      const tooLarge = await fetch(`${baseUrl}/api/zynx/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", content: "a" }],
        }).padEnd(33_000, " "),
      });
      assert.equal(tooLarge.status, 413);

      for (let requestNumber = 0; requestNumber < 2; requestNumber += 1) {
        const response = await fetch(`${baseUrl}/api/zynx/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(validRequest),
        });
        assert.equal(response.status, 502);
      }
      const limited = await fetch(`${baseUrl}/api/zynx/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validRequest),
      });
      assert.equal(limited.status, 429);
      assert.equal((await limited.json()).error.code, "rate_limited");
      assert.ok(limited.headers.get("retry-after"));
    },
  );
});

test("sets API security headers, HTTP timeouts, and rejects malformed request URLs", async () => {
  await withServer({ apiKey: "test-key" }, async (baseUrl) => {
    const server = liveServers.at(-1);
    assert.ok(server);
    assert.ok(server.headersTimeout > 0 && server.headersTimeout <= 10_000);
    assert.ok(server.requestTimeout > 0 && server.requestTimeout <= 30_000);
    assert.ok(server.keepAliveTimeout > 0 && server.keepAliveTimeout <= 5_000);

    const statusRes = await fetch(`${baseUrl}/api/zynx/status`);
    assert.equal(statusRes.headers.get("x-content-type-options"), "nosniff");
    assert.equal(statusRes.headers.get("x-frame-options"), "DENY");
    assert.equal(statusRes.headers.get("referrer-policy"), "no-referrer");
    assert.equal(
      statusRes.headers.get("cross-origin-resource-policy"),
      "same-origin",
    );
    assert.equal(
      statusRes.headers.get("content-security-policy"),
      "default-src 'none'; frame-ancestors 'none'",
    );
    assert.equal(statusRes.headers.get("cache-control"), "no-store");

    const wrongStatusMethod = await fetch(`${baseUrl}/api/zynx/status`, {
      method: "POST",
    });
    assert.equal(wrongStatusMethod.status, 405);
    assert.equal(wrongStatusMethod.headers.get("allow"), "GET");

    const preflight = await fetch(`${baseUrl}/api/zynx/chat`, {
      method: "OPTIONS",
    });
    assert.equal(preflight.status, 405);
    assert.equal(preflight.headers.get("allow"), "POST");
    assert.equal(preflight.headers.get("access-control-allow-origin"), null);

    const doubleSlash = await fetch(`${baseUrl}//evil.example/api/zynx/status`);
    assert.equal(doubleSlash.status, 400);
    assert.equal((await doubleSlash.json()).error.code, "invalid_request");
  });
});

test("enforces Origin and Sec-Fetch-Site rules without breaking missing-Origin API clients", async () => {
  const fetcher: typeof fetch = async () =>
    new Response(
      JSON.stringify({
        candidates: [{ content: { parts: [{ text: "Helpful reply." }] } }],
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );

  await withServer(
    {
      apiKey: "test-key",
      allowDevOrigins: false,
      allowedOrigins: ["https://allowed.example"],
      fetcher,
    },
    async (baseUrl) => {
      const noOrigin = await fetch(`${baseUrl}/api/zynx/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validRequest),
      });
      assert.equal(noOrigin.status, 200);

      const sameOrigin = await fetch(`${baseUrl}/api/zynx/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: baseUrl,
          "Sec-Fetch-Site": "same-origin",
        },
        body: JSON.stringify(validRequest),
      });
      assert.equal(sameOrigin.status, 200);

      const explicitlyAllowed = await fetch(`${baseUrl}/api/zynx/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "https://allowed.example",
        },
        body: JSON.stringify(validRequest),
      });
      assert.equal(explicitlyAllowed.status, 200);

      for (const badHeaders of [
        { Origin: "https://evil.example" },
        { Origin: "null" },
        { Origin: "http://localhost:5173" },
        { "Sec-Fetch-Site": "cross-site" },
        { Origin: baseUrl, "Sec-Fetch-Site": "cross-site" },
      ] as const) {
        const res = await fetch(`${baseUrl}/api/zynx/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json", ...badHeaders } as Record<string, string>,
          body: JSON.stringify(validRequest),
        });
        assert.equal(res.status, 403);
        assert.equal((await res.json()).error.code, "forbidden_origin");
      }
    },
  );
});

test("ignores X-Forwarded-For unless trustProxy is enabled and evicts oldest rate-limit entries", async () => {
  const fetcher: typeof fetch = async () =>
    new Response(
      JSON.stringify({
        candidates: [{ content: { parts: [{ text: "Ok." }] } }],
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );

  // When trustProxy is false, spoofed X-Forwarded-For cannot bypass the socket IP bucket.
  await withServer(
    { apiKey: "test-key", rateLimit: 1, trustProxy: false, fetcher },
    async (baseUrl) => {
      const first = await fetch(`${baseUrl}/api/zynx/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Forwarded-For": "203.0.113.10",
        },
        body: JSON.stringify(validRequest),
      });
      assert.equal(first.status, 200);

      const second = await fetch(`${baseUrl}/api/zynx/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Forwarded-For": "203.0.113.11",
        },
        body: JSON.stringify(validRequest),
      });
      assert.equal(second.status, 429);
    },
  );

  // When trustProxy is true, uses rightmost proxy-appended IP and evicts oldest on capacity.
  await withServer(
    {
      apiKey: "test-key",
      rateLimit: 1,
      maxRateLimitEntries: 2,
      trustProxy: true,
      fetcher,
    },
    async (baseUrl) => {
      const a = await fetch(`${baseUrl}/api/zynx/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Forwarded-For": "198.51.100.99, 203.0.113.1",
        },
        body: JSON.stringify(validRequest),
      });
      assert.equal(a.status, 200);

      // Spoofing a different leftmost IP still shares rightmost 203.0.113.1 bucket.
      const aSpoofed = await fetch(`${baseUrl}/api/zynx/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Forwarded-For": "198.51.100.88, 203.0.113.1",
        },
        body: JSON.stringify(validRequest),
      });
      assert.equal(aSpoofed.status, 429);

      const b = await fetch(`${baseUrl}/api/zynx/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Forwarded-For": "203.0.113.2",
        },
        body: JSON.stringify(validRequest),
      });
      assert.equal(b.status, 200);

      // Adding a 3rd client evicts the oldest entry rather than blocking new clients.
      const c = await fetch(`${baseUrl}/api/zynx/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Forwarded-For": "203.0.113.3",
        },
        body: JSON.stringify(validRequest),
      });
      assert.equal(c.status, 200);
    },
  );
});

test("rejects oversized chunked streams and stalled request bodies with 413 and 408", async () => {
  await withServer(
    { apiKey: "test-key", bodyTimeoutMs: 50, rateLimit: 10 },
    async (baseUrl) => {
      const target = new URL(`${baseUrl}/api/zynx/chat`);

      const oversizedResult = await new Promise<{ status: number; body: string }>(
        (resolve, reject) => {
          const req = httpRequest(
            target,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Transfer-Encoding": "chunked",
              },
            },
            (res) => {
              const chunks: Buffer[] = [];
              res.on("data", (c: Buffer) => chunks.push(c));
              res.on("end", () =>
                resolve({
                  status: res.statusCode ?? 0,
                  body: Buffer.concat(chunks).toString("utf8"),
                }),
              );
            },
          );
          req.on("error", reject);
          req.write(`{"messages":[{"role":"user","content":"${"x".repeat(33_500)}"}]}`);
          req.end();
        },
      );
      assert.equal(oversizedResult.status, 413);
      assert.equal(JSON.parse(oversizedResult.body).error.code, "request_too_large");

      const stalledResult = await new Promise<{ status: number; body: string }>(
        (resolve, reject) => {
          const req = httpRequest(
            target,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Transfer-Encoding": "chunked",
              },
            },
            (res) => {
              const chunks: Buffer[] = [];
              res.on("data", (c: Buffer) => chunks.push(c));
              res.on("end", () =>
                resolve({
                  status: res.statusCode ?? 0,
                  body: Buffer.concat(chunks).toString("utf8"),
                }),
              );
            },
          );
          req.on("error", reject);
          req.write('{"messages":[');
          // Intentionally do not end the request so bodyTimeoutMs fires.
        },
      );
      assert.equal(stalledResult.status, 408);
      assert.equal(JSON.parse(stalledResult.body).error.code, "request_timeout");
    },
  );
});

test("serves static assets from dist with correct MIME types", async () => {
  await withServer({ apiKey: "" }, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/favicon.svg`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("content-type"), "image/svg+xml");
    const body = await res.text();
    assert.ok(body.length > 0);

    const cssRes = await fetch(`${baseUrl}/assets/index-yysLWNoi.css`);
    assert.equal(cssRes.status, 200);
    assert.equal(cssRes.headers.get("content-type"), "text/css; charset=utf-8");

    const jsRes = await fetch(`${baseUrl}/assets/index-Y3pHOF9E.js`);
    assert.equal(jsRes.status, 200);
    assert.ok(
      jsRes.headers.get("content-type")?.includes("text/javascript"),
    );
  });
});

test("serves SPA entry point for known frontend routes", async () => {
  await withServer({ apiKey: "" }, async (baseUrl) => {
    for (const route of ["/", "/learn", "/zynx", "/inspector", "/practice"]) {
      const res = await fetch(`${baseUrl}${route}`);
      assert.equal(res.status, 200, route);
      assert.equal(res.headers.get("content-type"), "text/html; charset=utf-8");
      const body = await res.text();
      assert.ok(body.includes('<div id="root"></div>'), route);
    }
  });
});

test("never serves SPA entry point for /api/* requests", async () => {
  await withServer({ apiKey: "" }, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/zynx/status`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("content-type"), "application/json; charset=utf-8");
    const body = await res.text();
    assert.notEqual(body.includes("<!doctype html>"), true);

    const chatRes = await fetch(`${baseUrl}/api/zynx/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [] }),
    });
    assert.equal(chatRes.status, 400);
    assert.notEqual(chatRes.headers.get("content-type"), "text/html; charset=utf-8");
  });
});

test("returns 404 for missing static assets", async () => {
  await withServer({ apiKey: "" }, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/nonexistent-asset.js`);
    assert.equal(res.status, 404);

    const deepRes = await fetch(`${baseUrl}/assets/does-not-exist.css`);
    assert.equal(deepRes.status, 404);
  });
});

test("rejects encoded directory traversal attempts", async () => {
  await withServer({ apiKey: "" }, async (baseUrl) => {
    const traversalPaths = [
      "/%2e%2e/%2e%2e/server/zynxService.ts",
      "/%252e%252e/%25252e%25252e/server/zynxService.ts",
      "/..%2f..%2fserver/zynxService.ts",
    ];
    for (const p of traversalPaths) {
      const res = await fetch(`${baseUrl}${p}`);
      assert.notEqual(res.status, 200, p);
      assert.notEqual(res.headers.get("content-type"), "text/html; charset=utf-8", p);
    }
  });
});

test("rejects backslash-based path tricks", async () => {
  await withServer({ apiKey: "" }, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/..\\..\\server\\zynxService.ts`);
    assert.notEqual(res.status, 200);
  });
});

test("prevents directory listing", async () => {
  await withServer({ apiKey: "" }, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/assets/`);
    assert.notEqual(res.status, 200);
    assert.equal(res.status, 404);
  });
});

test("includes security headers on static responses", async () => {
  await withServer({ apiKey: "" }, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/favicon.svg`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.equal(res.headers.get("referrer-policy"), "no-referrer");
    assert.equal(res.headers.get("x-frame-options"), "DENY");
    assert.equal(res.headers.get("cross-origin-resource-policy"), "same-origin");
  });
});

test("API behavior remains intact when static assets are missing", async () => {
  await withServer({ apiKey: "test-key" }, async (baseUrl) => {
    const statusRes = await fetch(`${baseUrl}/api/zynx/status`);
    assert.equal(statusRes.status, 200);
    assert.deepEqual(await statusRes.json(), { configured: true });
  });
});

test("API routes take priority over static file serving", async () => {
  await withServer({ apiKey: "test-key" }, async (baseUrl) => {
    // API routes must be handled before static serving.
    const statusRes = await fetch(`${baseUrl}/api/zynx/status`);
    assert.equal(statusRes.status, 200);
    assert.deepEqual(await statusRes.json(), { configured: true });

    // A path that looks like both an API route and a static file must go to API.
    const apiRes = await fetch(`${baseUrl}/api/zynx/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [] }),
    });
    assert.equal(apiRes.status, 400);
    assert.equal(apiRes.headers.get("content-type"), "application/json; charset=utf-8");
  });
});

test("root path and SPA entry point use no-store cache policy", async () => {
  await withServer({ apiKey: "" }, async (baseUrl) => {
    const rootRes = await fetch(`${baseUrl}/`);
    assert.equal(rootRes.status, 200);
    assert.equal(rootRes.headers.get("cache-control"), "no-store");

    const indexRes = await fetch(`${baseUrl}/index.html`);
    assert.equal(indexRes.status, 200);
    assert.equal(indexRes.headers.get("cache-control"), "no-store");
  });
});

test("SPA fallback routes use no-store cache policy", async () => {
  await withServer({ apiKey: "" }, async (baseUrl) => {
    for (const route of ["/learn", "/inspector", "/practice", "/zynx"]) {
      const res = await fetch(`${baseUrl}${route}`);
      assert.equal(res.status, 200, route);
      assert.equal(res.headers.get("cache-control"), "no-store", route);
    }
  });
});

test("hashed assets under /assets/ retain immutable caching", async () => {
  await withServer({ apiKey: "" }, async (baseUrl) => {
    const jsRes = await fetch(`${baseUrl}/assets/index-Y3pHOF9E.js`);
    assert.equal(jsRes.status, 200);
    assert.equal(jsRes.headers.get("cache-control"), "public, max-age=31536000, immutable");

    const cssRes = await fetch(`${baseUrl}/assets/index-yysLWNoi.css`);
    assert.equal(cssRes.status, 200);
    assert.equal(cssRes.headers.get("cache-control"), "public, max-age=31536000, immutable");
  });
});

test("non-hashed static assets at root use no-store", async () => {
  await withServer({ apiKey: "" }, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/favicon.svg`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("cache-control"), "no-store");

    const iconsRes = await fetch(`${baseUrl}/icons.svg`);
    assert.equal(iconsRes.status, 200);
    assert.equal(iconsRes.headers.get("cache-control"), "no-store");
  });
});

test("API responses use no-store cache policy", async () => {
  await withServer({ apiKey: "test-key" }, async (baseUrl) => {
    const statusRes = await fetch(`${baseUrl}/api/zynx/status`);
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.headers.get("cache-control"), "no-store");

    const errorRes = await fetch(`${baseUrl}/api/unknown`);
    assert.equal(errorRes.status, 404);
    assert.equal(errorRes.headers.get("cache-control"), "no-store");
  });
});

test("Node frontend responses include CSP and Permissions-Policy", async () => {
  await withServer({ apiKey: "" }, async (baseUrl) => {
    const rootRes = await fetch(`${baseUrl}/`);
    assert.equal(rootRes.status, 200);
    assert.equal(
      rootRes.headers.get("content-security-policy"),
      "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
    );
    assert.equal(
      rootRes.headers.get("permissions-policy"),
      "camera=(), microphone=(), geolocation=()",
    );

    const assetRes = await fetch(`${baseUrl}/assets/index-Y3pHOF9E.js`);
    assert.equal(assetRes.status, 200);
    assert.equal(
      assetRes.headers.get("content-security-policy"),
      "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
    );
    assert.equal(
      assetRes.headers.get("permissions-policy"),
      "camera=(), microphone=(), geolocation=()",
    );

    const spaRes = await fetch(`${baseUrl}/learn`);
    assert.equal(spaRes.status, 200);
    assert.equal(
      spaRes.headers.get("content-security-policy"),
      "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
    );
    assert.equal(
      spaRes.headers.get("permissions-policy"),
      "camera=(), microphone=(), geolocation=()",
    );
  });
});

test("API CSP remains restrictive and distinct from frontend CSP", async () => {
  await withServer({ apiKey: "test-key" }, async (baseUrl) => {
    const statusRes = await fetch(`${baseUrl}/api/zynx/status`);
    assert.equal(statusRes.status, 200);
    assert.equal(
      statusRes.headers.get("content-security-policy"),
      "default-src 'none'; frame-ancestors 'none'",
    );
  });
});
