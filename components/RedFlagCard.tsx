"use client";

import { AlertOctagon, AlertTriangle, Info } from "lucide-react";
import type { RedFlag } from "@/lib/types";

export function RedFlagCard({ flag }: { flag: RedFlag }) {
  const styles =
    flag.severity === "high"
      ? {
          border: "border-rose-200 dark:border-rose-900/70",
          chip: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200",
          iconColor: "text-rose-600 dark:text-rose-400",
          Icon: AlertOctagon,
        }
      : flag.severity === "medium"
        ? {
            border: "border-amber-200 dark:border-amber-900/70",
            chip: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
            iconColor: "text-amber-600 dark:text-amber-400",
            Icon: AlertTriangle,
          }
        : {
            border: "border-slate-200 dark:border-slate-800",
            chip: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
            iconColor: "text-slate-500 dark:text-slate-400",
            Icon: Info,
          };

  const Icon = styles.Icon;

  return (
    <div
      className={`rounded-xl border bg-white p-4 shadow-xs dark:bg-slate-900 ${styles.border}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon className={`h-4 w-4 shrink-0 ${styles.iconColor}`} aria-hidden="true" />
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {flag.label}
          </h4>
        </div>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${styles.chip}`}
        >
          {flag.severity}
        </span>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
        {flag.explanation}
      </p>

      {flag.matches.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {flag.matches.slice(0, 4).map((m, idx) => (
            <span
              key={idx}
              className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
            >
              {m.text}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
