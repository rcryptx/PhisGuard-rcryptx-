import { getHostnameLabels, isIpLiteralHost } from "./hostname";
import type { ParsedUrlInput, UrlFinding } from "./types";

const commonBrands = [
  "amazon",
  "apple",
  "dhl",
  "facebook",
  "fedex",
  "google",
  "instagram",
  "microsoft",
  "netflix",
  "paypal",
  "ups",
  "github",
  "gitlab",
  "bitbucket",
  "slack",
  "discord",
  "telegram",
  "whatsapp",
  "signal",
  "twitter",
  "x",
  "linkedin",
  "yahoo",
  "outlook",
  "office365",
  "office",
  "adobe",
  "dropbox",
  "box",
  "onedrive",
  "icloud",
  "zoom",
  "teams",
  "webex",
  "atlassian",
  "jira",
  "confluence",
  "salesforce",
  "hubspot",
  "shopify",
  "stripe",
  "square",
  "coinbase",
  "binance",
  "kraken",
  "robinhood",
  "chase",
  "bankofamerica",
  "wellsfargo",
  "citibank",
  "capitalone",
  "amex",
  "americanexpress",
];

const commonTopLevelDomains = new Set([
  "com",
  "net",
  "org",
  "co",
  "io",
  "gov",
  "edu",
  "info",
  "biz",
  "me",
  "ai",
  "app",
  "dev",
  "online",
  "site",
  "website",
  "web",
  "cloud",
  "tech",
  "store",
  "shop",
  "xyz",
  "top",
  "club",
  "live",
  "space",
]);

const suspiciousTopLevelDomains = new Set([
  "tk",
  "ml",
  "ga",
  "cf",
  "gq",
  "top",
  "xyz",
  "loan",
  "work",
  "party",
  "click",
  "link",
  "download",
  "stream",
  "racing",
  "win",
  "bid",
  "trade",
  "accountants",
  "science",
  "review",
  "date",
  "faith",
  "cricket",
  "men",
  "pw",
  "buzz",
  "wang",
  "kim",
  "country",
  "rest",
  "gdn",
  "mom",
  "onl",
]);

const urlShorteners = new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "ow.ly",
  "is.gd",
  "buff.ly",
  "adf.ly",
  "bit.do",
  "cutt.ly",
  "shorturl.at",
  "rb.gy",
  "v.gd",
  "tr.im",
  "u.to",
  "tiny.cc",
  "lnkd.in",
  "fb.me",
  "youtu.be",
  "go2l.ink",
  "rebrand.ly",
  "short.io",
  "short.gy",
  "shor.by",
  "urlzs.com",
  "1url.cf",
  "urlz.fr",
  "cutt.us",
  "qr.ae",
  "qrco.de",
]);

const brandActionPattern =
  /^(?:amazon|apple|dhl|facebook|fedex|google|instagram|microsoft|netflix|paypal|ups|github|gitlab|bitbucket|slack|discord|telegram|whatsapp|signal|twitter|linkedin|yahoo|outlook|office365|office|adobe|dropbox|box|onedrive|icloud|zoom|teams|webex|atlassian|jira|confluence|salesforce|hubspot|shopify|stripe|square|coinbase|binance|kraken|robinhood|chase|bankofamerica|wellsfargo|citibank|capitalone|amex|americanexpress)[-_](?:account|auth|login|secure|support|update|verify|signin|signon|password|credential|recovery|reset|unlock|verify)$|^(?:account|auth|login|secure|support|update|verify|signin|signon|password|credential|recovery|reset|unlock|verify)[-_](?:amazon|apple|dhl|facebook|fedex|google|instagram|microsoft|netflix|paypal|ups|github|gitlab|bitbucket|slack|discord|telegram|whatsapp|signal|twitter|linkedin|yahoo|outlook|office365|office|adobe|dropbox|box|onedrive|icloud|zoom|teams|webex|atlassian|jira|confluence|salesforce|hubspot|shopify|stripe|square|coinbase|binance|kraken|robinhood|chase|bankofamerica|wellsfargo|citibank|capitalone|amex|americanexpress)$/;

const redirectParameterPattern =
  /^(?:continue|dest|destination|next|redirect|return|target|url|goto|forward|redirect_uri|redirecturl|nextpage|returnto|return_to|callback|continue_to|continueurl)$/i;
const sensitiveParameterPattern =
  /^(?:access[_-]?token|api[_-]?key|auth|password|passwd|secret|session[_-]?id|csrf|token|bearer|jwt|authorization|credential|private[_-]?key|ssh[_-]?key|api[_-]?secret|client[_-]?secret)$/i;

const phishingPathKeywords = [
  "login",
  "signin",
  "sign-on",
  "signon",
  "auth",
  "authenticate",
  "verify",
  "verification",
  "confirm",
  "confirmation",
  "validate",
  "validation",
  "secure",
  "security",
  "account",
  "access",
  "credential",
  "password",
  "passwd",
  "recovery",
  "reset",
  "unlock",
  "update",
  "upgrade",
  "billing",
  "payment",
  "invoice",
  "statement",
  "transaction",
  "wallet",
  "crypto",
  "bitcoin",
  "ethereum",
  "bank",
  "banking",
  "financial",
  "finance",
  "payroll",
  "tax",
  "refund",
  "reward",
  "gift",
  "prize",
  "winner",
  "congratulations",
  "claim",
  "redeem",
  "offer",
  "promo",
  "discount",
  "coupon",
  "voucher",
  "free",
  "trial",
  "subscription",
  "membership",
  "premium",
  "pro",
  "activate",
  "activation",
  "verify-account",
  "verify-identity",
  "identity-verification",
  "kyc",
  "aml",
  "compliance",
  "audit",
  "review",
  "suspend",
  "suspended",
  "locked",
  "blocked",
  "restricted",
  "limited",
  "unusual",
  "activity",
  "alert",
  "warning",
  "notice",
  "notification",
  "action-required",
  "required-action",
  "immediate",
  "urgent",
  "important",
  "critical",
  "final",
  "last",
  "notice",
];

function finding(
  ruleId: string,
  title: string,
  severity: UrlFinding["severity"],
  explanation: string,
  evidence: string,
  recommendation: string,
  limitation: string,
): UrlFinding {
  return {
    ruleId,
    title,
    severity,
    explanation,
    evidence,
    recommendation,
    limitation,
  };
}

function hasMisleadingBrandDomain(hostname: string) {
  const labels = getHostnameLabels(hostname);

  for (let index = 0; index < labels.length - 2; index += 1) {
    const brand = labels[index];
    const followingLabel = labels[index + 1];
    if (
      commonBrands.includes(brand) &&
      commonTopLevelDomains.has(followingLabel) &&
      index + 2 < labels.length
    ) {
      const actualSuffix = labels.slice(index + 2);
      if (!actualSuffix.includes(brand)) return `${brand}.${followingLabel}`;
    }
  }

  return undefined;
}

function findExternalRedirect(
  parsed: ParsedUrlInput,
): { parameter: string; hostname: string } | undefined {
  for (const [parameter, value] of parsed.url.searchParams) {
    if (!redirectParameterPattern.test(parameter)) continue;

    try {
      const destination = new URL(value);
      if (
        (destination.protocol === "http:" ||
          destination.protocol === "https:") &&
        destination.hostname &&
        destination.hostname !== parsed.url.hostname
      ) {
        return { parameter, hostname: destination.hostname };
      }
    } catch {
      continue;
    }
  }

  return undefined;
}

function checkUrlShortener(hostname: string): string | undefined {
  const lowerHostname = hostname.toLowerCase();
  for (const shortener of urlShorteners) {
    if (lowerHostname === shortener || lowerHostname.endsWith(`.${shortener}`)) {
      return shortener;
    }
  }
  return undefined;
}

function checkSuspiciousTld(hostname: string): string | undefined {
  const labels = getHostnameLabels(hostname);
  if (labels.length === 0) return undefined;
  const tld = labels[labels.length - 1].toLowerCase();
  if (suspiciousTopLevelDomains.has(tld)) {
    return tld;
  }
  return undefined;
}

function checkBrandInPath(path: string, hostname: string): string | undefined {
  const lowerPath = path.toLowerCase();
  const lowerHostname = hostname.toLowerCase();
  const registrableLabels = getHostnameLabels(lowerHostname).slice(-2);
  const registrableDomain = registrableLabels.join(".");

  for (const brand of commonBrands) {
    if (lowerPath.includes(`/${brand}/`) || lowerPath.includes(`/${brand}-`) ||
        lowerPath.includes(`-${brand}/`) || lowerPath.endsWith(`/${brand}`) ||
        lowerPath.endsWith(`-${brand}`)) {
      // Check if the brand is NOT in the actual registrable domain
      if (!registrableDomain.includes(brand)) {
        return brand;
      }
    }
  }
  return undefined;
}

function countPhishingKeywords(pathAndQuery: string): number {
  const lower = pathAndQuery.toLowerCase();
  let count = 0;
  for (const keyword of phishingPathKeywords) {
    if (lower.includes(keyword)) {
      count += 1;
    }
  }
  return count;
}

export function detectUrlFindings(parsed: ParsedUrlInput): UrlFinding[] {
  const { url, rawAuthority, rawHostname, raw, pathAndQuery } = parsed;
  const findings: UrlFinding[] = [];
  const hostname = url.hostname.toLowerCase();
  const labels = getHostnameLabels(hostname);

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    findings.push(
      finding(
        "unsupported-scheme",
        "Unsupported URL scheme",
        ["javascript:", "data:", "file:", "vbscript:"].includes(url.protocol)
          ? "high"
          : "medium",
        "This inspector only evaluates HTTP and HTTPS URL structure. Other schemes may refer to local files, embedded content, or application actions.",
        `Scheme: ${url.protocol}`,
        "Do not open this address unless you expected this type of link and understand what it will do.",
        "This only reads the scheme text. It cannot determine what the link would do, whether the surrounding message is trustworthy, or whether the scheme is expected in this context.",
      ),
    );
    return findings;
  }

  if (url.protocol === "http:") {
    findings.push(
      finding(
        "unencrypted-http",
        "Connection is not encrypted by HTTPS",
        "medium",
        "HTTP does not protect the connection from being read or altered in transit in the way HTTPS is designed to.",
        `Scheme: ${url.protocol}`,
        "For sign-ins or sensitive information, navigate to the service's known HTTPS address instead.",
        "A site can still be trustworthy without HTTPS, and a missing HTTPS indicator says nothing about the site's intent or content.",
      ),
    );
  }

  if (!url.hostname) {
    findings.push(
      finding(
        "missing-hostname",
        "Hostname is missing",
        "high",
        "A web URL needs a hostname to identify the destination site.",
        `Parsed address has no hostname (scheme: ${url.protocol}).`,
        "Check the address and use the website's known hostname.",
        "This describes URL syntax alone; it does not identify any real destination.",
      ),
    );
    return findings;
  }

  if (isIpLiteralHost(hostname)) {
    findings.push(
      finding(
        "ip-address-hostname",
        "Address uses an IP literal",
        "medium",
        "The URL points directly to a numeric IP address instead of using a named domain. This can be legitimate, but is less typical for public services.",
        `Hostname: ${hostname}`,
        "Verify that you expected this exact IP address before continuing.",
        "Many legitimate services and internal tools use IP addresses, and this check cannot determine who operates the address.",
      ),
    );
  }

  const rawHasUnicode = rawHostname
    .split("")
    .some((character) => character.charCodeAt(0) > 0x7f);
  if (rawHasUnicode) {
    findings.push(
      finding(
        "unicode-hostname",
        "Hostname contains Unicode characters",
        "medium",
        "Some Unicode letters can resemble characters from other writing systems. The browser converts internationalized hostnames to an ASCII representation.",
        `Entered hostname: ${rawHostname}; parsed hostname: ${hostname}`,
        "Compare the hostname with the organization's known address rather than relying on how similar the characters look.",
        "Similar-looking characters are not automatically deceptive, and this check does not confirm that a domain imitates a specific brand.",
      ),
    );
  }

  if (!rawHasUnicode && labels.some((label) => label.startsWith("xn--"))) {
    findings.push(
      finding(
        "punycode-hostname",
        "Hostname contains a punycode label",
        "medium",
        "Punycode is used to represent internationalized domain labels. Some visually similar characters can be difficult to distinguish from ordinary Latin letters.",
        `Hostname label: ${labels.find((label) => label.startsWith("xn--"))}`,
        "Verify the exact domain through a trusted source before entering information.",
        "Punycode is a standard, legitimate encoding; its presence does not by itself indicate impersonation.",
      ),
    );
  }

  const misleadingBrand = hasMisleadingBrandDomain(hostname);
  if (misleadingBrand) {
    findings.push(
      finding(
        "brand-domain-in-subdomain",
        "Brand-like domain text appears before another domain",
        "high",
        "The hostname contains a familiar brand name followed by a domain ending such as .com, but that text appears before the hostname's trailing labels.",
        `Hostname contains "${misleadingBrand}" before trailing labels "${labels.slice(-2).join(".")}".`,
        "Read the hostname from right to left and use the brand's known app or website instead.",
        "The brand text may simply be part of a legitimate domain, and this heuristic uses a small built-in brand list rather than a registry.",
      ),
    );
  }

  const impersonationLabel = labels.find((label) =>
    brandActionPattern.test(label),
  );
  if (impersonationLabel) {
    findings.push(
      finding(
        "brand-action-hostname",
        "Hostname combines a brand-like name with an account action",
        "medium",
        "A hostname label combines a familiar brand name with terms often used in sign-in or account prompts. This pattern alone does not establish who operates the domain.",
        `Hostname label: ${impersonationLabel}`,
        "Confirm the complete domain using a trusted source before signing in.",
        "A label combining a brand-like word and a sign-in term does not establish who controls the domain.",
      ),
    );
  }

  const subdomainCount = Math.max(0, labels.length - 2);
  if (subdomainCount > 4) {
    findings.push(
      finding(
        "deep-subdomain",
        "Hostname has many subdomain levels",
        "low",
        "Several labels appear before the final two hostname labels. Deep subdomains can be legitimate, but make the actual site domain harder to notice.",
        `${subdomainCount} labels appear before the final two hostname labels.`,
        "Identify the domain near the end of the hostname and verify it independently.",
        "Many subdomains serve normal, legitimate purposes, and the count alone does not indicate risk.",
      ),
    );
  }

  if (url.username || url.password || rawAuthority.includes("@")) {
    findings.push(
      finding(
        "embedded-credentials",
        "URL contains embedded credentials",
        "high",
        "The URL includes user information before the hostname. This structure can obscure which host the browser will contact and may expose credentials in copied URLs.",
        "The authority contains a username or password before @; credential values are not displayed.",
        "Do not use the link. Remove it from messages and navigate to the intended service through a trusted route.",
        "Some legitimate links include user information, and this check cannot tell whether those credentials are current or intentional.",
      ),
    );
  }

  if ((rawAuthority.match(/@/g) ?? []).length > 1) {
    findings.push(
      finding(
        "multiple-at-signs",
        "Authority contains multiple @ characters",
        "medium",
        "Multiple @ characters can make the boundary between user information and hostname difficult to interpret.",
        "More than one literal @ appears in the URL authority.",
        "Do not rely on the displayed text; verify the destination domain independently.",
        "Standard parsers read only the final @ as the credential boundary, so the pattern is confusing rather than proof of harm.",
      ),
    );
  }

  if (url.port) {
    const portNum = parseInt(url.port, 10);
    const isDefaultPort =
      (url.protocol === "http:" && portNum === 80) ||
      (url.protocol === "https:" && portNum === 443);
    if (!isDefaultPort) {
      findings.push(
        finding(
          "nonstandard-port",
          "URL uses a non-default port",
          "low",
          "The destination uses a port other than the default port for its scheme. This is common in some applications, but should be expected.",
          `Port: ${url.port}`,
          "Confirm that this service is expected to use this port before entering sensitive information.",
          "Non-default ports are common in development and self-hosted services and are not a reliable indicator of intent.",
        ),
      );
    }
  }

  if (raw.length > 2048) {
    findings.push(
      finding(
        "long-url",
        "URL is unusually long",
        raw.length > 8192 ? "high" : "medium",
        "The URL is substantially longer than most ordinary links and may be difficult to inspect. Length alone does not indicate malicious behavior.",
        `Length: ${raw.length} characters (review threshold: 2,048).`,
        "Avoid opening an unexpectedly long link. Use a known route to reach the intended service.",
        "Long URLs are frequently legitimate, and length varies with tracking, filters, and data payloads.",
      ),
    );
  }

  const encodedCharacters = pathAndQuery.match(/%[0-9a-f]{2}/gi) ?? [];
  const malformedEncoding = /%(?![0-9a-f]{2})/i.test(pathAndQuery);
  const lowerPathAndQuery = pathAndQuery.toLowerCase();
  const encodedControl = ["%00", "%0a", "%0d"].some((escape) =>
    lowerPathAndQuery.includes(escape),
  );
  const doubleEncodedSeparator = /%25(?:2e|2f|5c|40)/i.test(pathAndQuery);
  if (encodedControl || doubleEncodedSeparator) {
    findings.push(
      finding(
        "encoded-control-or-separator",
        "Path or query contains encoded control or separator characters",
        "medium",
        "Encoded control characters or double-encoded separators can make a URL's apparent structure differ from how another system interprets it.",
        encodedControl
          ? "Path or query contains an encoded null, line feed, or carriage return."
          : "Path or query contains a double-encoded dot, slash, backslash, or @ separator.",
        "Do not open the link if it was unexpected; verify the intended destination through a trusted route.",
        "Percent-encoding has many legitimate uses, and this check cannot confirm that another system would misparse the input.",
      ),
    );
  } else if (
    encodedCharacters.length >= 8 &&
    encodedCharacters.length / Math.max(1, pathAndQuery.length) >= 0.15
  ) {
    findings.push(
      finding(
        "dense-url-encoding",
        "Path or query is heavily percent-encoded",
        "low",
        "A large share of the path or query uses percent-encoding, which makes the visible address harder to review. Encoding also has many legitimate uses.",
        `${encodedCharacters.length} encoded octets in ${pathAndQuery.length} path/query characters.`,
        "Use a trusted source to confirm the destination instead of trying to interpret an unfamiliar encoded link.",
        "Heavy encoding can result from ordinary parameters, non-Latin text, or signed data and is not harmful on its own.",
      ),
    );
  }

  if (malformedEncoding) {
    findings.push(
      finding(
        "malformed-percent-encoding",
        "Path or query contains an incomplete percent escape",
        "low",
        "A percent sign in a URL escape is not followed by two hexadecimal digits. Different systems may handle malformed escapes inconsistently.",
        "An incomplete percent escape appears in the path or query; values are omitted.",
        "If the URL was unexpected, avoid opening it and request a clean link through a trusted channel.",
        "Browsers usually recover from malformed escapes, and the input may simply be truncated or copied incorrectly.",
      ),
    );
  }

  const sensitiveParameter = [...url.searchParams.keys()].find((parameter) =>
    sensitiveParameterPattern.test(parameter),
  );
  if (sensitiveParameter) {
    findings.push(
      finding(
        "sensitive-query-parameter",
        "Query parameter name suggests sensitive data",
        "low",
        "The query contains a parameter name commonly associated with credentials or tokens. Values in URLs may be stored in browser history, logs, or referrer data.",
        `Parameter name: ${sensitiveParameter}; its value is not displayed.`,
        "Avoid sharing this URL. If it contains a live credential or token, use the service's official process to replace or revoke it.",
        "The parameter name does not reveal the value, and the value may be a non-sensitive placeholder.",
      ),
    );
  }

  const externalRedirect = findExternalRedirect(parsed);
  if (externalRedirect) {
    findings.push(
      finding(
        "external-redirect-parameter",
        "Redirect parameter points to a different hostname",
        "low",
        "A redirect-style query parameter contains an absolute HTTP(S) destination on a different hostname. Such parameters can be legitimate, but can also obscure where a user will end up.",
        `Parameter "${externalRedirect.parameter}" names hostname "${externalRedirect.hostname}", different from "${hostname}".`,
        "Check the final destination and avoid signing in after an unexpected redirect.",
        "Redirect parameters are widely used for legitimate sign-in and navigation flows and do not mean the destination is harmful.",
      ),
    );
  }

  // NEW: URL shortener detection
  const shortener = checkUrlShortener(hostname);
  if (shortener) {
    findings.push(
      finding(
        "url-shortener",
        "URL uses a known shortening service",
        "medium",
        "The hostname belongs to a URL shortening service. Shortened links hide the true destination and are commonly used in phishing and malware distribution.",
        `Hostname matches known shortener: ${shortener}`,
        "Expand the link using a preview service or navigate to the intended destination through a known route.",
        "URL shorteners have many legitimate uses, and this check cannot determine the final destination.",
      ),
    );
  }

  // NEW: Suspicious TLD detection
  const suspiciousTld = checkSuspiciousTld(hostname);
  if (suspiciousTld) {
    findings.push(
      finding(
        "suspicious-tld",
        "Hostname uses a top-level domain associated with abuse",
        "low",
        "The domain uses a TLD that is frequently used for spam, phishing, or malicious activity due to low registration costs and lax verification.",
        `Top-level domain: .${suspiciousTld}`,
        "Exercise additional caution. Verify the domain through multiple trusted sources.",
        "Many legitimate sites use these TLDs, and the TLD alone does not indicate malicious intent.",
      ),
    );
  }

  // NEW: Brand name in path (but not in registrable domain)
  const brandInPath = checkBrandInPath(url.pathname, hostname);
  if (brandInPath) {
    findings.push(
      finding(
        "brand-in-path",
        "Brand name appears in URL path but not in the registrable domain",
        "medium",
        "The URL path contains a well-known brand name, but the actual domain (registrable domain) does not belong to that brand. This is a common phishing technique.",
        `Brand "${brandInPath}" found in path, but registrable domain is "${labels.slice(-2).join(".")}"`,
        "Verify the complete domain using a trusted source. The path can contain any text and does not indicate the site's true identity.",
        "Legitimate sites may reference other brands in their paths, and this check uses a limited brand list.",
      ),
    );
  }

  // NEW: Phishing keywords in path/query.
  // Keywords on a brand's own registrable domain (e.g. paypal.com/account) are
  // ordinary account paths, not phishing signals, so they are exempted.
  const phishingKeywordCount = countPhishingKeywords(pathAndQuery);
  const registrableDomain = getHostnameLabels(hostname).slice(-2).join(".");
  const isOnBrandDomain = commonBrands.some((brand) =>
    registrableDomain.includes(brand)
  );
  if (phishingKeywordCount >= 3 && !isOnBrandDomain) {
    findings.push(
      finding(
        "phishing-keywords",
        "URL path or query contains multiple phishing-related keywords",
        "medium",
        "The URL contains several terms commonly used in phishing attempts (e.g., login, verify, account, secure, update, billing, payment).",
        `${phishingKeywordCount} phishing-related keywords detected in path/query.`,
        "Be extremely cautious. Verify the URL through official channels before entering any information.",
        "These keywords can appear in legitimate URLs (e.g., /login, /account), and their presence alone does not confirm phishing.",
      ),
    );
  } else if (phishingKeywordCount >= 1 && !isOnBrandDomain) {
    findings.push(
      finding(
        "phishing-keywords",
        "URL path or query contains phishing-related keywords",
        "low",
        "The URL contains terms commonly used in phishing attempts (e.g., login, verify, account, secure, update, billing, payment).",
        `${phishingKeywordCount} phishing-related keyword(s) detected in path/query.`,
        "Verify the URL through official channels before entering any information.",
        "These keywords can appear in legitimate URLs (e.g., /login, /account), and their presence alone does not confirm phishing.",
      ),
    );
  }

  return findings;
}