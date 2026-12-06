"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import {
  Copy,
  Flag,
  Info,
  RotateCcw,
  Share2,
  ShieldCheck,
} from "lucide-react";
import { ActionLists } from "@/components/ActionLists";
import { AnalyzerForm } from "@/components/AnalyzerForm";
import { HighlightedText } from "@/components/HighlightedText";
import { HistoryPanel } from "@/components/HistoryPanel";
import { RedFlagCard } from "@/components/RedFlagCard";
import { RiskGauge } from "@/components/RiskGauge";
import { SampleCases } from "@/components/SampleCases";
import { StorageBadge } from "@/components/StorageBadge";
import { useToast } from "@/components/Toast";
import type { SampleCase } from "@/data/samples";
import { useHistory } from "@/lib/hooks/useHistory";
import { useSession } from "@/lib/hooks/useSession";
import type { AnalysisResult } from "@/lib/types";

export default function AnalyzerPage() {
  const sessionId = useSession();
  const { showToast } = useToast();
  const handleHistoryError = useCallback(
    (msg: string) => showToast(msg, "error"),
    [showToast]
  );

  const {
    checks,
    loading: historyLoading,
    storageMode,
    setStorageMode,
    addLocalCheck,
    deleteHistory,
  } = useHistory(sessionId, handleHistoryError);

  const [input, setInput] = useState("");
  const [analyzedText, setAnalyzedText] = useState("");
  const [activeSampleId, setActiveSampleId] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);

  const runAnalysis = useCallback(
    async (textToAnalyze: string) => {
      const trimmed = textToAnalyze.trim();
      if (!trimmed) {
        showToast("Please paste a suspicious message or URL first.", "error");
        return;
      }

      setAnalyzing(true);
      try {
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            input: trimmed,
            sessionId: sessionId || "anonymous",
          }),
        });

        const data = (await res.json()) as {
          result?: AnalysisResult;
          storage?: "cloud" | "local";
          snippet?: string;
          error?: string;
        };

        if (!res.ok || !data.result) {
          throw new Error(data.error || "Analysis failed. Please try again.");
        }

        const storage = data.storage ?? "local";
        setStorageMode(storage);
        setResult(data.result);
        setAnalyzedText(trimmed);

        addLocalCheck(
          {
            id: `${Date.now()}`,
            createdAt: new Date().toISOString(),
            verdict: data.result.verdict,
            score: data.result.score,
            scamType: data.result.scamType,
            inputKind: data.result.inputKind,
            snippet: data.snippet ?? trimmed.slice(0, 160),
            sessionId: sessionId || "anonymous",
          },
          storage
        );

        setTimeout(() => {
          resultRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
          });
        }, 60);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Could not analyze input.";
        showToast(message, "error");
      } finally {
        setAnalyzing(false);
      }
    },
    [sessionId, showToast, setStorageMode, addLocalCheck]
  );

  const handleSelectSample = (sample: SampleCase) => {
    setActiveSampleId(sample.id);
    setInput(sample.input);
    void runAnalysis(sample.input);
  };

  const handleClear = () => {
    setInput("");
    setActiveSampleId(null);
    setResult(null);
    setAnalyzedText("");
  };

  const handleCopyReport = async () => {
    if (!result) return;
    const reportText = [
      `AI Scam Shield Assessment: ${result.verdict.toUpperCase()} RISK (${result.score}/100)`,
      `Category: ${result.scamType}`,
      `Summary: ${result.summary}`,
      `Top Red Flags: ${
        result.redFlags.map((f) => f.label).join(", ") || "None"
      }`,
      `Emergency (India): Call 1930 or report at https://cybercrime.gov.in`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(reportText);
      showToast("Safety report copied to clipboard.", "success");
    } catch {
      showToast("Could not access clipboard.", "error");
    }
  };

  const handleShareWarning = async () => {
    if (!result) return;
    const shareText = `Scam Alert (${result.verdict.toUpperCase()} Risk - ${result.scamType}): ${result.summary} Stay safe and verify via official apps. Report scams at cybercrime.gov.in or call 1930.`;

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "AI Scam Shield Warning",
          text: shareText,
        });
        return;
      } catch {
        // User cancelled or share unsupported; fall back to copy
      }
    }

    try {
      await navigator.clipboard.writeText(shareText);
      showToast("Warning message copied so you can paste & share it.", "success");
    } catch {
      showToast("Unable to share right now.", "error");
    }
  };

  const handleDeleteHistory = async () => {
    await deleteHistory();
    showToast("Your session check history has been deleted.", "info");
  };

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="space-y-3 text-center sm:text-left">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/70 dark:text-indigo-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Instant SMS, WhatsApp, UPI &amp; URL Scam Checker</span>
          </span>
          <StorageBadge mode={storageMode} />
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Spot digital scams before you tap or pay.
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          Paste any suspicious message, UPI collect prompt, or link. Get an instant risk score, inline red flags, plain-language explanation, and step-by-step protection advice.
        </p>
      </section>

      {/* Sample Cases */}
      <SampleCases
        onSelect={handleSelectSample}
        disabled={analyzing}
        activeId={activeSampleId}
      />

      {/* Input Form */}
      <AnalyzerForm
        value={input}
        onChange={(val) => {
          setInput(val);
          if (activeSampleId) setActiveSampleId(null);
        }}
        onSubmit={() => void runAnalysis(input)}
        onClear={handleClear}
        loading={analyzing}
      />

      {/* Live Analysis Result Region */}
      <div ref={resultRef} aria-live="polite" className="space-y-5">
        {result && (
          <section
            aria-label="Analysis results"
            className="space-y-5 rounded-3xl border border-slate-200/80 bg-slate-100/60 p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900/50"
          >
            <RiskGauge
              score={result.score}
              verdict={result.verdict}
              scamType={result.scamType}
              source={result.source}
              inputKind={result.inputKind}
              storageMode={storageMode}
            />

            {/* Plain-language summary */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                <Info className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                <h3 className="text-sm font-bold uppercase tracking-wide">
                  Why this looks {result.verdict === "low" ? "safe / low risk" : "risky"}
                </h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-200">
                {result.summary}
              </p>
            </div>

            {/* Inline highlighted input */}
            <HighlightedText text={analyzedText} redFlags={result.redFlags} />

            {/* Red Flag Cards */}
            {result.redFlags.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                  Detected Red Flags ({result.redFlags.length})
                </h3>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {result.redFlags.map((flag) => (
                    <RedFlagCard key={flag.id} flag={flag} />
                  ))}
                </div>
              </div>
            )}

            {/* Do / Don't Action Lists + Emergency Box */}
            <ActionLists
              verdict={result.verdict}
              doList={result.doList}
              dontList={result.dontList}
            />

            {/* Result Actions */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => void handleCopyReport()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy report</span>
              </button>

              <button
                type="button"
                onClick={() => void handleShareWarning()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Share warning</span>
              </button>

              <Link
                href={`/reports?category=${encodeURIComponent(result.scamType)}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-950"
              >
                <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Report this scam</span>
              </Link>

              <button
                type="button"
                onClick={handleClear}
                className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Analyze another</span>
              </button>
            </div>
          </section>
        )}
      </div>

      {/* Recent checks history */}
      <HistoryPanel
        checks={checks}
        loading={historyLoading}
        onDeleteAll={() => void handleDeleteHistory()}
      />

      {/* Disclaimer */}
      <p className="text-center text-xs text-slate-500 dark:text-slate-400">
        Automated guidance, not a guarantee. When in doubt, verify through official channels.
      </p>
    </div>
  );
}
