"use client";

import { Sparkles } from "lucide-react";
import { SAMPLE_CASES, type SampleCase } from "@/data/samples";

interface SampleCasesProps {
  onSelect: (sample: SampleCase) => void;
  disabled?: boolean;
  activeId?: string | null;
}

export function SampleCases({
  onSelect,
  disabled = false,
  activeId = null,
}: SampleCasesProps) {
  return (
    <section aria-label="One-click sample messages" className="space-y-2.5">
      <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        <Sparkles className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
        <span>Try a real-world sample (auto-runs)</span>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
        {SAMPLE_CASES.map((sample) => {
          const isActive = activeId === sample.id;
          return (
            <button
              key={sample.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(sample)}
              className={`group flex flex-col items-start rounded-xl border p-3 text-left transition focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-60 ${
                isActive
                  ? "border-indigo-500 bg-indigo-50/80 dark:border-indigo-500 dark:bg-indigo-950/50"
                  : "border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700 dark:hover:bg-slate-800/80"
              }`}
            >
              <span className="text-xs font-semibold text-slate-900 group-hover:text-indigo-700 dark:text-slate-100 dark:group-hover:text-indigo-300">
                {sample.title}
              </span>
              <span className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                {sample.subtitle}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
