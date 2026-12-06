import { DetectorOutput, findRegexMatches, makeRedFlag } from "./matchHelper";

const MONEY_LURE_PATTERNS = [
  /\b(?:you have won|you won|congratulations[!,. ]+you(?:'ve| have)? won|lucky draw|winner|lottery|jackpot|bumper prize|inaam|jeet gaye)\b/gi,
  /\b(?:cashback|bonus reward|claim (?:your )?(?:prize|reward|refund|money|cashback)|free gift|tax refund)\b/gi,
  /\b(?:processing fee|registration fee|verification fee|security deposit|pay (?:rs\.?|inr|₹)?\s*\d+\s*(?:to|for)|paise bhejo|double your money)\b/gi,
];

export function detectMoneyLure(text: string): DetectorOutput {
  const matches = findRegexMatches(text, MONEY_LURE_PATTERNS);
  if (matches.length === 0) {
    return { flag: null, categories: [] };
  }

  const hasFeeDemand = matches.some((m) =>
    /(?:fee|deposit|pay|paise bhejo)/i.test(m.text)
  );
  const weight = hasFeeDemand ? 22 : 18;

  return {
    flag: makeRedFlag(
      "money-lure",
      "Too-Good-To-Be-True Money Lure or Advance Fee",
      hasFeeDemand ? "high" : "medium",
      weight,
      matches,
      "Unexpected prizes, cashbacks, or requests to pay a small 'registration/processing fee' to unlock money are classic scam hooks."
    ),
    categories: ["lottery_prize"],
    signalTag: "payment",
  };
}
