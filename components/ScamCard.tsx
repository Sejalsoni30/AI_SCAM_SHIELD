"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

export interface ScamGuideEntry {
  id: string;
  title: string;
  category: string;
  riskLevel: "high" | "medium" | "low";
  steps: string[];
  redFlags: string[];
  example: string;
  howToStaySafe: string[];
}

export function ScamCard({ scam }: { scam: ScamGuideEntry }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
          {scam.category}
        </span>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            scam.riskLevel === "high"
              ? "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200"
              : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200"
          }`}
        >
          {scam.riskLevel === "high" ? (
            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {scam.riskLevel === "high" ? "High Risk" : "Medium Risk"}
        </span>
      </div>

      <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
        {scam.title}
      </h2>

      <div className="mt-3 space-y-1.5">
        <p className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          How it works (3 steps)
        </p>
        <ol className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
          {scam.steps.map((step, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {i + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
        <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Example Scam Message
        </p>
        <p className="mt-1 font-mono text-xs leading-relaxed text-slate-700 dark:text-slate-300">
          &ldquo;{scam.example}&rdquo;
        </p>
      </div>

      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        aria-expanded={expanded}
        className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        {expanded ? (
          <>
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
            <span>Hide Red Flags &amp; Safety Tips</span>
          </>
        ) : (
          <>
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
            <span>View Red Flags &amp; How to Stay Safe</span>
          </>
        )}
      </button>

      {expanded && (
        <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-rose-700 dark:text-rose-400">
              Key Red Flags
            </p>
            <ul className="mt-1.5 space-y-1 text-xs text-slate-700 sm:text-sm dark:text-slate-300">
              {scam.redFlags.map((flag, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>How to stay safe</span>
            </p>
            <ul className="mt-1.5 space-y-1 text-xs text-slate-700 sm:text-sm dark:text-slate-300">
              {scam.howToStaySafe.map((tip, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </article>
  );
}
