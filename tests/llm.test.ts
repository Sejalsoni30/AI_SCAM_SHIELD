import { describe, expect, it } from "vitest";
import { runHeuristics } from "@/lib/heuristics";
import { analyzeWithLLM, mergeAnalysisResults } from "@/lib/llm";

describe("LLM layer fallback & merge", () => {
  it("returns null immediately when no LLM API keys are configured", async () => {
    const heuristic = runHeuristics("URGENT: Your SBI KYC is suspended");
    const llmResult = await analyzeWithLLM(
      "URGENT: Your SBI KYC is suspended",
      heuristic
    );
    expect(llmResult).toBeNull();
  });

  it("merges valid LLM result using 50/50 score average and dedupes red flags", () => {
    const heuristic = runHeuristics(
      "URGENT: Your SBI KYC is suspended! Click https://bit.ly/sbi-kyc"
    );
    const merged = mergeAnalysisResults(heuristic, {
      score: 90,
      scamType: "Bank KYC Phishing",
      summary: "This is a classic phishing SMS targeting bank customers.",
      redFlags: [
        {
          label: heuristic.redFlags[0].label,
          severity: "high",
          explanation: "Duplicate label should be deduped.",
        },
        {
          label: "Suspicious Call-To-Action",
          severity: "high",
          explanation: "Asks user to click an external shortened link.",
        },
      ],
      doList: ["Verify via the official SBI YONO app."],
      dontList: ["Do not tap the shortened link."],
    });

    expect(merged.source).toBe("ai+rules");
    expect(merged.score).toBe(Math.round(0.5 * heuristic.score + 0.5 * 90));
    expect(merged.verdict).toBe("high");
    expect(
      merged.redFlags.filter(
        (f) =>
          f.label.toLowerCase() === heuristic.redFlags[0].label.toLowerCase()
      )
    ).toHaveLength(1);
    expect(
      merged.redFlags.some((f) => f.label === "Suspicious Call-To-Action")
    ).toBe(true);
  });
});
