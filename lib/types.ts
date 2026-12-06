export type Severity = "low" | "medium" | "high";

export interface RedFlagMatch {
  start: number;
  end: number;
  text: string;
}

export interface RedFlag {
  id: string;
  label: string;
  severity: Severity;
  weight: number;
  matches: RedFlagMatch[];
  explanation: string;
}

export interface AnalysisResult {
  score: number;
  verdict: Severity;
  scamType: string;
  redFlags: RedFlag[];
  summary: string;
  doList: string[];
  dontList: string[];
  source: "rules" | "ai+rules";
  inputKind: "text" | "url";
}

export interface CheckRecord {
  id: string;
  createdAt: string;
  verdict: Severity;
  score: number;
  scamType: string;
  inputKind: "text" | "url";
  snippet: string;
  sessionId: string;
}

export type ReportChannel =
  | "sms"
  | "whatsapp"
  | "email"
  | "call"
  | "upi"
  | "other";

export interface ScamReport {
  id: string;
  createdAt: string;
  category: string;
  channel: ReportChannel;
  description: string;
  redactedExample: string;
  upvotes: number;
  status: "visible" | "hidden";
}

export interface StatsSummary {
  totalChecks: number;
  high: number;
  medium: number;
  low: number;
  totalReports: number;
}
