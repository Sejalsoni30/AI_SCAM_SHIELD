import { DetectorOutput, findRegexMatches, makeRedFlag } from "./matchHelper";

const UPI_PATTERNS = [
  /\b(?:collect request|payment request|accept (?:the )?request to receive|approve (?:the )?(?:upi )?(?:collect )?request)\b/gi,
  /\b(?:scan (?:this |the )?qr(?:\s+code)? to (?:receive|get|claim)|qr scan karke paise)\b/gi,
  /\b(?:enter (?:your )?(?:upi )?pin to (?:receive|get|claim)|paise lene ke liye pin)\b/gi,
];

export function detectUpiTricks(text: string): DetectorOutput {
  const matches = findRegexMatches(text, UPI_PATTERNS);
  if (matches.length === 0) {
    return { flag: null, categories: [] };
  }

  return {
    flag: makeRedFlag(
      "upi-tricks",
      "UPI Receive-Money Trick (Collect / QR / PIN)",
      "high",
      28,
      matches,
      "You NEVER enter a UPI PIN, scan a QR code, or approve a collect request to receive money. Doing so deducts money from your account."
    ),
    categories: ["upi_fraud"],
    signalTag: "payment",
  };
}
