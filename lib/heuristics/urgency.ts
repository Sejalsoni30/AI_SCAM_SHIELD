import { DetectorOutput, findRegexMatches, makeRedFlag } from "./matchHelper";

const URGENCY_PATTERNS = [
  /\b(?:immediately|urgent(?:ly)?|act now|right now|within \d+ hours?|today only|last warning|final notice|expires? (?:soon|today))\b/gi,
  /\b(?:account (?:will be |has been )?(?:blocked|suspended|deactivated|frozen|closed)|kyc (?:is )?(?:suspended|expired|pending)|electricity (?:will be )?disconnected|power cut)\b/gi,
  /\b(?:legal action|arrest warrant|digital arrest|police complaint|court notice|penalty|fine)\b/gi,
  /\b(?:turant|abhi karein|block ho jayega|band ho jayega|antim chetavni)\b/gi,
];

export function detectUrgency(text: string): DetectorOutput {
  const matches = findRegexMatches(text, URGENCY_PATTERNS);
  if (matches.length === 0) {
    return { flag: null, categories: [] };
  }

  const hasThreat = matches.some((m) =>
    /(?:blocked|suspended|arrest|legal action|disconnected|block ho jayega|band ho jayega)/i.test(
      m.text
    )
  );
  const hasArrest = matches.some((m) =>
    /(?:arrest|police complaint|court notice|legal action)/i.test(m.text)
  );

  const weight = hasThreat ? 20 : 14;
  return {
    flag: makeRedFlag(
      "urgency",
      "Urgency or Threat Pressure",
      hasThreat ? "high" : "medium",
      weight,
      matches,
      "Scammers create artificial panic (account block, disconnection, or legal threat) to stop you from verifying calmly."
    ),
    categories: hasArrest ? ["digital_arrest"] : ["bank_kyc"],
    signalTag: "urgency",
  };
}
