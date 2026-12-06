import { DetectorOutput, findRegexMatches, makeRedFlag } from "./matchHelper";

const CREDENTIAL_PATTERNS = [
  /\b(?:share|send|tell|provide|enter|submit|verify|confirm|update|type)\s+(?:your\s+)?(?:otp|one[- ]time password|pin|upi pin|atm pin|mpin|cvv|password|passcode|aadhaar|aadhar|pan(?:\s+card)?|card number|debit card|credit card)\b/gi,
  /\b(?:otp|pin|cvv|password|aadhaar|pan)\s+(?:bhejo|batao|daalo|share karein|required|mandatory)\b/gi,
  /\bverify[- ]?(?:pan|aadhaar|kyc|otp|pin)\b/gi,
];

const NEGATIVE_GUARD_RE =
  /\b(?:do not|don't|never)\s+share\s+(?:this\s+|your\s+)?(?:otp|pin|cvv|password)/i;

export function detectCredentials(text: string): DetectorOutput {
  const rawMatches = findRegexMatches(text, CREDENTIAL_PATTERNS);
  const matches = rawMatches.filter((m) => {
    const contextStart = Math.max(0, m.start - 25);
    const contextSlice = text.slice(contextStart, m.end + 10);
    return !NEGATIVE_GUARD_RE.test(contextSlice);
  });

  if (matches.length === 0) {
    return { flag: null, categories: [] };
  }

  return {
    flag: makeRedFlag(
      "credentials",
      "Sensitive Credential or OTP Request",
      "high",
      24,
      matches,
      "Legitimate banks and officials never ask you to share or enter your OTP, PIN, CVV, password, or Aadhaar/PAN over chat or unverified links."
    ),
    categories: ["credential_theft"],
    signalTag: "credential",
  };
}
