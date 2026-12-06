import { NextResponse } from "next/server";
import { z } from "zod";
import { getStore, runWithStoreFallback } from "@/lib/db";
import { createRedactedSnippet } from "@/lib/db/redact";
import { runHeuristics } from "@/lib/heuristics";
import { analyzeWithLLM, mergeAnalysisResults } from "@/lib/llm";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

export const runtime = "nodejs";

const AnalyzeRequestSchema = z.object({
  input: z
    .string()
    .transform((s) => s.trim())
    .refine((s) => s.length >= 1, "Please paste a message or URL to analyze.")
    .refine(
      (s) => s.length <= 4000,
      "Input is too long. Please keep it under 4,000 characters."
    ),
  sessionId: z
    .string()
    .trim()
    .min(4, "Invalid session ID.")
    .max(128, "Invalid session ID.")
    .optional()
    .default("anonymous"),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit("analyze", ip, 20, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many requests. Please wait ${limit.retryAfterSec}s before trying again.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSec) },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const parsed = AnalyzeRequestSchema.safeParse(body);
  if (!parsed.success) {
    const firstMessage =
      parsed.error.issues[0]?.message ?? "Invalid input provided.";
    return NextResponse.json({ error: firstMessage }, { status: 400 });
  }

  const { input, sessionId } = parsed.data;

  // 1. Always run deterministic offline heuristics first
  const heuristicResult = runHeuristics(input);

  // 2. Optionally enhance with LLM (fails open to heuristics on timeout/missing key)
  let finalResult = heuristicResult;
  try {
    const llmResult = await analyzeWithLLM(input, heuristicResult);
    finalResult = mergeAnalysisResults(heuristicResult, llmResult);
  } catch {
    finalResult = heuristicResult;
  }

  // 3. Persist redacted snippet only; never block or fail the analysis response
  const snippet = createRedactedSnippet(input, 160);
  let storage: "cloud" | "local" = getStore().mode;
  let degraded = false;

  try {
    const savePromise = runWithStoreFallback((store) =>
      store.saveCheck({
        sessionId,
        verdict: finalResult.verdict,
        score: finalResult.score,
        scamType: finalResult.scamType,
        inputKind: finalResult.inputKind,
        snippet,
      })
    );

    const timeoutPromise = new Promise<null>((resolve) =>
      setTimeout(() => resolve(null), 1500)
    );

    const outcome = await Promise.race([savePromise, timeoutPromise]);
    if (outcome) {
      storage = outcome.storage;
      degraded = outcome.degraded;
    }
  } catch {
    storage = "local";
    degraded = true;
  }

  return NextResponse.json({
    result: finalResult,
    storage,
    degraded,
    snippet,
  });
}
