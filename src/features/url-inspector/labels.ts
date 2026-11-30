import type { FindingSeverity, RiskCategory } from "./types";

export const riskLabels: Record<RiskCategory, string> = {
  "invalid-url": "Invalid URL",
  "high-risk": "High Risk",
  suspicious: "Suspicious",
  "low-risk": "Low Risk",
  "no-obvious-threat-detected": "No Obvious Threat Detected",
  "unknown-insufficient-evidence": "Unknown / Insufficient Evidence",
};

export const riskDescriptions: Record<RiskCategory, string> = {
  "invalid-url": "This input could not be analyzed as a valid absolute URL.",
  "high-risk": "Multiple high-severity structural indicators were found. This URL exhibits patterns strongly associated with phishing or malicious activity.",
  suspicious: "One or more medium-severity structural indicators were found. This URL has suspicious characteristics that warrant caution.",
  "low-risk": "Only low-severity structural indicators were found. This URL has minor structural anomalies but no clear phishing patterns.",
  "no-obvious-threat-detected":
    "No indicators from the current set of local structural rules were found. This does not guarantee safety—live reputation and content were not checked.",
  "unknown-insufficient-evidence":
    "The URL structure could not be fully analyzed due to parsing limitations or insufficient structural signals.",
};

export const severityLabels: Record<FindingSeverity, string> = {
  high: "High severity",
  medium: "Medium severity",
  low: "Low severity",
};

export const severityRank: FindingSeverity[] = ["high", "medium", "low"];