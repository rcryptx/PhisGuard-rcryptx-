import { useState } from "react";
import { Check, Copy } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { buildUrlReport } from "./report";
import type { UrlAnalysisResult } from "./types";
import { cn } from "@/lib/utils";

type CopyStatus = "idle" | "copied" | "error";

export function CopyableReport({ result }: { result: UrlAnalysisResult }) {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const report = buildUrlReport(result);

  async function handleCopy() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(report);
      } else {
        throw new Error("Clipboard unavailable");
      }
      setStatus("copied");
    } catch {
      setStatus("error");
    }
    window.setTimeout(() => setStatus("idle"), 2500);
  }

  return (
    <details className="group card-elevated mt-5">
      <summary className={cn(
        'flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-5 py-4 text-sm font-medium',
        'text-text-secondary hover:text-text-primary',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus',
      )}>
        Copyable analysis report
        <span aria-hidden="true" className="text-xs font-normal text-text-muted transition-transform group-open:rotate-180">▾</span>
      </summary>
      <div className="border-t border-border-subtle px-5 py-4">
        <p className="body-sm">A plain-text summary of this analysis. User information and query values are omitted. Review the text before sharing it.</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button type="button" variant="ghost" size="sm" onClick={handleCopy}>
            {status === "copied" ? (
              <Check aria-hidden="true" size={15} strokeWidth={2} />
            ) : (
              <Copy aria-hidden="true" size={15} strokeWidth={2} />
            )}
            {status === "copied" ? "Copied" : "Copy report"}
          </Button>
          <span role="status" aria-live="polite" className="body-sm text-text-tertiary">
            {status === "copied"
              ? "Report copied to the clipboard."
              : status === "error"
                ? "Copy failed. Select the text below and copy it manually."
                : ""}
          </span>
        </div>
        <pre className="mt-3 max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-border-subtle bg-surface p-4 font-mono text-xs leading-6 text-text-secondary">
          {report}
        </pre>
      </div>
    </details>
  );
}