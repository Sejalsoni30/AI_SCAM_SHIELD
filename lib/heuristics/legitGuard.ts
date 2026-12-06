const LEGIT_PROTECTIVE_PATTERNS = [
  /\b(?:do not|don't|never)\s+share\s+(?:this\s+|your\s+)?(?:otp|pin|cvv|password)\b/i,
  /\bbank\s+never\s+(?:asks|calls)\s+for\s+(?:your\s+)?(?:otp|pin|cvv)\b/i,
  /\b(?:if not done by you|if not initiated by you|valid for \d+\s*min)/i,
  /\b(?:debited|credited)\s+(?:with|by|for)\s+(?:rs\.?|inr|₹)/i,
];

/**
 * Computes a negative score adjustment when a message matches genuine protective
 * bank/transaction alerts and lacks active attack signals.
 */
export function computeLegitDampener(
  text: string,
  hasAttackSignal: boolean
): number {
  if (hasAttackSignal) {
    return 0;
  }

  let hits = 0;
  for (const pattern of LEGIT_PROTECTIVE_PATTERNS) {
    if (pattern.test(text)) {
      hits += 1;
    }
  }

  if (hits === 0) {
    return 0;
  }

  return Math.min(30, hits * 15);
}
