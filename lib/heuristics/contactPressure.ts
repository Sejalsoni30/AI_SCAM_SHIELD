import { DetectorOutput, findRegexMatches, makeRedFlag } from "./matchHelper";

const CONTACT_PRESSURE_PATTERNS = [
  /\b(?:call (?:this |on )?(?:number|helpline|immediately)|contact (?:us )?(?:on|at)\s+\+?\d|missed call)\b/gi,
  /\b(?:do not tell anyone|don't tell anyone|keep (?:this )?confidential|stay on (?:the )?(?:call|video call)|do not disconnect|kisi ko mat batana)\b/gi,
];

export function detectContactPressure(text: string): DetectorOutput {
  const matches = findRegexMatches(text, CONTACT_PRESSURE_PATTERNS);
  if (matches.length === 0) {
    return { flag: null, categories: [] };
  }

  const hasSecrecy = matches.some((m) =>
    /(?:confidential|not tell|stay on|disconnect|mat batana)/i.test(m.text)
  );

  return {
    flag: makeRedFlag(
      "contact-pressure",
      "Secrecy or Unverified Callback Pressure",
      hasSecrecy ? "high" : "medium",
      hasSecrecy ? 20 : 12,
      matches,
      "Telling you to call an unverified mobile number or keep the matter secret ('do not tell anyone') is a classic social-engineering tactic."
    ),
    categories: hasSecrecy ? ["digital_arrest"] : ["general_scam"],
  };
}
