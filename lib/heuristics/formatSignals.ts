import { DetectorOutput, findRegexMatches, makeRedFlag } from "./matchHelper";

const FORMAT_PATTERNS = [
  /\b[A-Z]{4,}(?:\s+[A-Z]{4,}){1,}\b/g,
  /!{2,}/g,
];

export function detectFormatSignals(text: string): DetectorOutput {
  const matches = findRegexMatches(text, FORMAT_PATTERNS);
  if (matches.length === 0) {
    return { flag: null, categories: [] };
  }

  return {
    flag: makeRedFlag(
      "format-signals",
      "Aggressive Formatting (ALL CAPS / Repeated Punctuation)",
      "low",
      4,
      matches,
      "Excessive capitalization or multiple exclamation marks are commonly used in spam and phishing lures to provoke quick reactions."
    ),
    categories: [],
  };
}
