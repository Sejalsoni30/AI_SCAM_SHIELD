import { DetectorOutput, findRegexMatches, makeRedFlag } from "./matchHelper";

const JOB_SCAM_PATTERNS = [
  /\b(?:work from home|part[- ]time job|earn (?:rs\.?|inr|₹)?\s*[\d,]+(?:\s*(?:to|-)\s*(?:rs\.?|inr|₹)?\s*[\d,]+)?\s*(?:per day|daily|weekly)|ghar baithe)\b/gi,
  /\b(?:like and subscribe|youtube (?:task|video)|telegram (?:task|channel)|whatsapp task|prepaid task|vip task)\b/gi,
  /\b(?:pay to unlock|unlock (?:vip )?tasks|daily payout|no experience needed)\b/gi,
];

export function detectJobScam(text: string): DetectorOutput {
  const matches = findRegexMatches(text, JOB_SCAM_PATTERNS);
  if (matches.length === 0) {
    return { flag: null, categories: [] };
  }

  const weight = matches.length >= 2 ? 28 : 20;

  return {
    flag: makeRedFlag(
      "job-scam",
      "Task / Work-From-Home Job Scam Pattern",
      matches.length >= 2 ? "high" : "medium",
      weight,
      matches,
      "Unrealistic daily income for simple 'like & subscribe' or Telegram tasks—especially when paired with a fee or deposit—is a widespread job scam."
    ),
    categories: ["job_task"],
  };
}
