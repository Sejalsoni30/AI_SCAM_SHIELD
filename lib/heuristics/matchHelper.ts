import type { RedFlag, RedFlagMatch, Severity } from "@/lib/types";

export type ScamCategory =
  | "bank_kyc"
  | "upi_fraud"
  | "job_task"
  | "lottery_prize"
  | "digital_arrest"
  | "remote_access"
  | "courier_customs"
  | "phishing_url"
  | "credential_theft"
  | "general_scam"
  | "safe";

export interface DetectorOutput {
  flag: RedFlag | null;
  categories: ScamCategory[];
  signalTag?:
    | "urgency"
    | "credential"
    | "payment"
    | "url_risk"
    | "remote_access";
}

/**
 * Finds all non-overlapping matches for a list of regular expressions.
 */
export function findRegexMatches(
  text: string,
  patterns: RegExp[]
): RedFlagMatch[] {
  const raw: RedFlagMatch[] = [];

  for (const pattern of patterns) {
    const flags = pattern.flags.includes("g")
      ? pattern.flags
      : `${pattern.flags}g`;
    const re = new RegExp(pattern.source, flags);

    let match: RegExpExecArray | null;
    while ((match = re.exec(text)) !== null) {
      if (match[0].length === 0) {
        re.lastIndex += 1;
        continue;
      }
      raw.push({
        start: match.index,
        end: match.index + match[0].length,
        text: match[0],
      });
    }
  }

  raw.sort((a, b) => a.start - b.start || b.end - a.end);

  const deduped: RedFlagMatch[] = [];
  for (const item of raw) {
    const prev = deduped[deduped.length - 1];
    if (!prev || item.start >= prev.end) {
      deduped.push(item);
    }
  }

  return deduped;
}

export function makeRedFlag(
  id: string,
  label: string,
  severity: Severity,
  weight: number,
  matches: RedFlagMatch[],
  explanation: string
): RedFlag {
  return { id, label, severity, weight, matches, explanation };
}

export function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[] = Array.from({ length: n + 1 }, (_, i) => i);

  for (let i = 1; i <= m; i += 1) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }

  return dp[n];
}
