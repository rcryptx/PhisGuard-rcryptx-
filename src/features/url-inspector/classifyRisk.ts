import type { RiskCategory, UrlFinding } from "./types";

const SEVERITY_WEIGHTS = {
  high: 30,
  medium: 15,
  low: 5,
} as const;

const MAX_SCORE = 100;

function calculateRiskScore(findings: UrlFinding[]): number {
  let score = 0;
  for (const finding of findings) {
    score += SEVERITY_WEIGHTS[finding.severity];
  }
  // Cap the score at 100
  return Math.min(score, MAX_SCORE);
}

function scoreToCategory(score: number, hasFindings: boolean, hasHighSeverity: boolean, hasMediumSeverity: boolean): RiskCategory {
  if (!hasFindings) {
    return "no-obvious-threat-detected";
  }
  // If there are any high severity findings, it's high-risk
  if (hasHighSeverity) {
    return "high-risk";
  }
  // If there are medium severity findings, it's suspicious
  if (hasMediumSeverity) {
    return "suspicious";
  }
  // If only low severity findings
  if (score > 0) {
    return "low-risk";
  }
  return "no-obvious-threat-detected";
}

export function classifyRisk(findings: UrlFinding[]): RiskCategory {
  const score = calculateRiskScore(findings);
  const hasHighSeverity = findings.some(f => f.severity === "high");
  const hasMediumSeverity = findings.some(f => f.severity === "medium");
  return scoreToCategory(score, findings.length > 0, hasHighSeverity, hasMediumSeverity);
}

export function calculateRiskScoreAndCategory(findings: UrlFinding[]): {
  score: number;
  category: RiskCategory;
} {
  const score = calculateRiskScore(findings);
  const hasHighSeverity = findings.some(f => f.severity === "high");
  const hasMediumSeverity = findings.some(f => f.severity === "medium");
  return {
    score,
    category: scoreToCategory(score, findings.length > 0, hasHighSeverity, hasMediumSeverity),
  };
}