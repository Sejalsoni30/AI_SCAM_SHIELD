import type { AnalysisResult, RedFlag, Severity } from "@/lib/types";
import { detectContactPressure } from "./contactPressure";
import { detectCredentials } from "./credentials";
import { detectFormatSignals } from "./formatSignals";
import { detectImpersonation } from "./impersonation";
import { detectJobScam } from "./jobScam";
import { computeLegitDampener } from "./legitGuard";
import type { DetectorOutput, ScamCategory } from "./matchHelper";
import { detectMoneyLure } from "./moneyLure";
import { detectRemoteAccess } from "./remoteAccess";
import { buildSummary, getTemplateForCategory } from "./templates";
import { detectUpiTricks } from "./upiTricks";
import { detectUrgency } from "./urgency";
import { detectUrls, isStandaloneUrlInput } from "./urlAnalysis";

const PRIORITY_ORDER: ScamCategory[] = [
  "upi_fraud",
  "remote_access",
  "digital_arrest",
  "job_task",
  "courier_customs",
  "bank_kyc",
  "credential_theft",
  "phishing_url",
  "lottery_prize",
  "general_scam",
];

function scoreToVerdict(score: number): Severity {
  if (score >= 60) return "high";
  if (score >= 30) return "medium";
  return "low";
}

function pickDominantCategory(
  outputs: DetectorOutput[],
  verdict: Severity
): ScamCategory {
  if (verdict === "low" && outputs.every((o) => !o.flag || o.flag.weight <= 4)) {
    return "safe";
  }

  const categoryScores = new Map<ScamCategory, number>();
  for (const out of outputs) {
    if (!out.flag) continue;
    for (const cat of out.categories) {
      categoryScores.set(cat, (categoryScores.get(cat) ?? 0) + out.flag.weight);
    }
  }

  if (categoryScores.size === 0) {
    return verdict === "low" ? "safe" : "general_scam";
  }

  let best: ScamCategory = "general_scam";
  let bestScore = -1;

  for (const cat of PRIORITY_ORDER) {
    const score = categoryScores.get(cat) ?? 0;
    if (score > bestScore) {
      bestScore = score;
      best = cat;
    }
  }

  return best;
}

/**
 * Runs all offline heuristic detectors against untrusted text or URL input.
 * Pure function with deterministic scoring and false-positive protection.
 */
export function runHeuristics(rawInput: string): AnalysisResult {
  const input = rawInput.trim();
  const inputKind = isStandaloneUrlInput(input) ? "url" : "text";

  const outputs: DetectorOutput[] = [
    detectUrgency(input),
    detectCredentials(input),
    detectMoneyLure(input),
    detectUpiTricks(input),
    detectImpersonation(input),
    detectJobScam(input),
    detectRemoteAccess(input),
    detectContactPressure(input),
    detectFormatSignals(input),
    detectUrls(input),
  ];

  const redFlags: RedFlag[] = outputs
    .map((o) => o.flag)
    .filter((f): f is RedFlag => f !== null);

  let rawScore = redFlags.reduce((sum, f) => sum + f.weight, 0);

  const tags = new Set(
    outputs.map((o) => o.signalTag).filter((t): t is NonNullable<typeof t> => Boolean(t))
  );

  // Combination bonus: urgency + (credential request OR payment/URL risk) = +15
  if (
    tags.has("urgency") &&
    (tags.has("credential") || tags.has("payment") || tags.has("url_risk"))
  ) {
    rawScore += 15;
    redFlags.push({
      id: "combo-urgency-action",
      label: "High-Risk Combination (Urgency + Action/Payment)",
      severity: "high",
      weight: 15,
      matches: [],
      explanation:
        "Combining urgent pressure with a link, payment lure, or credential request is a strong indicator of an active scam.",
    });
  }

  const hasAttackSignal =
    tags.has("credential") ||
    tags.has("payment") ||
    tags.has("url_risk") ||
    tags.has("remote_access") ||
    outputs.some((o) => o.categories.includes("job_task"));

  const dampener = computeLegitDampener(input, hasAttackSignal);
  if (dampener > 0) {
    rawScore -= dampener;
  }

  const score = Math.max(0, Math.min(100, Math.round(rawScore)));
  const verdict = scoreToVerdict(score);

  const dominantCategory = pickDominantCategory(outputs, verdict);
  const template = getTemplateForCategory(dominantCategory);

  const sortedFlags = [...redFlags].sort((a, b) => b.weight - a.weight);
  const summary = buildSummary(
    verdict,
    template.scamType,
    sortedFlags.filter((f) => f.weight >= 8).map((f) => f.label)
  );

  return {
    score,
    verdict,
    scamType: template.scamType,
    redFlags: sortedFlags,
    summary,
    doList: template.doList,
    dontList: template.dontList,
    source: "rules",
    inputKind,
  };
}
