import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { analyzeUrl, urlSafetyDisclaimer } from "./analyzeUrl";
import { CopyableReport } from "./CopyableReport";
import { riskDescriptions, riskLabels, severityLabels, severityRank } from "./labels";
import { UrlAnatomyView } from "./UrlAnatomyView";
import type { FindingSeverity, UrlAnalysisResult } from "./types";
import { cn } from "@/lib/utils";

const severityPillStyles: Record<FindingSeverity, string> = {
  high: "border-error-500/20 bg-error-500/10 text-error-600 dark:bg-error-500/20 dark:text-error-400",
  medium: "border-warning-500/20 bg-warning-500/10 text-warning-600 dark:bg-warning-500/20 dark:text-warning-400",
  low: "border-border-default bg-surface-hover text-text-secondary",
};

const severityAccentStyles: Record<FindingSeverity, string> = {
  high: "border-l-4 border-error-500",
  medium: "border-l-4 border-warning-500",
  low: "border-l-4 border-border-strong",
};

const riskCategoryStyles: Record<string, string> = {
  "high-risk": "text-error-600 dark:text-error-400",
  suspicious: "text-warning-600 dark:text-warning-400",
  "low-risk": "text-blue-600 dark:text-blue-400",
  "no-obvious-threat-detected": "text-green-600 dark:text-green-400",
  "invalid-url": "text-text-secondary",
  "unknown-insufficient-evidence": "text-text-secondary",
};

function FindingsList({
  findings,
}: {
  findings: UrlAnalysisResult["findings"];
}) {
  if (findings.length === 0) {
    return (
      <div className="card p-5 mt-6">
        <h3 className="heading-4">No structural indicators found</h3>
        <p className="mt-2 body-sm">The URL did not match the current local rules. This is not a verdict about the website or its content.</p>
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-6">
      {severityRank.map((severity) => {
        const group = findings.filter((finding) => finding.severity === severity);
        if (group.length === 0) return null;

        return (
          <section key={severity} aria-labelledby={`findings-${severity}`}>
            <h3 id={`findings-${severity}`} className="mb-3 flex items-center gap-3 label">
              {severityLabels[severity]}
              <span className={cn('rounded-full border px-2 py-0.5 text-[0.65rem] font-medium normal-case tracking-normal', severityPillStyles[severity])}>
                {group.length}
              </span>
            </h3>
            <ul className="space-y-3">
              {group.map((finding) => (
                <li key={finding.ruleId} className={cn('card p-5', severityAccentStyles[severity])}>
                  <h4 className="heading-4">{finding.title}</h4>
                  <p className="mt-2 body-sm">{finding.explanation}</p>
                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-[6.5rem_1fr]">
                    <dt className="font-medium text-text-tertiary">Evidence</dt>
                    <dd className="break-words body-sm">{finding.evidence}</dd>
                    <dt className="font-medium text-text-tertiary">Limitation</dt>
                    <dd className="body-sm">{finding.limitation}</dd>
                    <dt className="font-medium text-text-tertiary">Recommendation</dt>
                    <dd className="body-sm">{finding.recommendation}</dd>
                  </dl>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

export function InspectorForm() {
  const [value, setValue] = useState("");
  const [result, setResult] = useState<UrlAnalysisResult | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult(analyzeUrl(value));
  }

  function handleClear() {
    setValue("");
    setResult(null);
  }

  return (
    <div className="space-y-6">
      <form className="card-elevated p-6" onSubmit={handleSubmit}>
        <label htmlFor="inspector-url" className="label-input">URL to analyze</label>
        <p id="inspector-help" className="body-sm">Enter a complete HTTP or HTTPS address. Analysis happens in this browser.</p>
        <input
          id="inspector-url"
          aria-describedby="inspector-help"
          autoComplete="url"
          inputMode="url"
          name="url"
          type="text"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="https://example.com"
          className="input mt-4"
        />
        <div className="mt-4 flex flex-wrap gap-3">
          <Button type="submit">Analyze URL</Button>
          <Button type="button" variant="secondary" onClick={handleClear}>Clear</Button>
        </div>
      </form>

      <aside className="card p-5">
        <h2 className="heading-4">Private by design</h2>
        <p className="mt-2 body-sm">This tool inspects URL text locally. It does not open or fetch the address, run its content, or send it to a server or reputation service. Submitted text is not saved by this page.</p>
        <p className="mt-3 border-t border-border-subtle pt-3 text-xs body-sm">{urlSafetyDisclaimer}</p>
      </aside>

      {!result && (
        <div className="card border-dashed border-border-default p-6 text-center">
          <h2 className="heading-4">Ready to analyze</h2>
          <p className="mt-2 body-sm">Results describe URL structure only. Start with a link you are unsure about, and use the findings as signals to verify&mdash;not as a definitive verdict.</p>
        </div>
      )}

      {result && (
        <section aria-labelledby="analysis-heading" aria-live="polite" className="card-elevated p-6">
          <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-5 sm:flex-row sm:items-start">
            <div>
              <p className="label">Local structural analysis</p>
              <div className="mt-2 flex items-center gap-3 flex-wrap">
                <h2 id="analysis-heading" className={`heading-3 ${riskCategoryStyles[result.risk]}`}>
                  {riskLabels[result.risk]}
                </h2>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${riskCategoryStyles[result.risk]} bg-opacity-10`}>
                  Score: {result.riskScore}/100
                </span>
              </div>
              <p className="mt-2 body-sm">{riskDescriptions[result.risk]}</p>
            </div>
            {result.findings.length > 0 && (
              <span className="badge">{result.findings.length} {result.findings.length === 1 ? "finding" : "findings"}</span>
            )}
          </div>

          {result.error ? (
            <p role="alert" className="mt-5 card border-border-error p-4 body-sm">{result.error}</p>
          ) : (
            <>
              <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-[6rem_1fr]">
                <dt className="font-medium text-text-tertiary">Scheme</dt>
                <dd className="body">{result.protocol}</dd>
                <dt className="font-medium text-text-tertiary">Hostname</dt>
                <dd className="break-all font-mono body">{result.hostname || "Not applicable for this scheme"}</dd>
                <dt className="font-medium text-text-tertiary">Address</dt>
                <dd className="break-all font-mono body">{result.normalizedUrl}</dd>
              </dl>
              {result.anatomy && (
                <UrlAnatomyView anatomy={result.anatomy} findings={result.findings} />
              )}
              <FindingsList findings={result.findings} />
            </>
          )}

          <CopyableReport result={result} />
        </section>
      )}
    </div>
  );
}