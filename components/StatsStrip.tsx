"use client";

import { Activity, FileWarning, ShieldAlert } from "lucide-react";
import type { StatsSummary } from "@/lib/types";
import { StorageBadge } from "./StorageBadge";

interface StatsStripProps {
  stats: StatsSummary | null;
  storageMode: "cloud" | "local";
}

export function StatsStrip({ stats, storageMode }: StatsStripProps) {
  const totalChecks = stats?.totalChecks ?? 0;
  const highPercent =
    totalChecks > 0 ? Math.round(((stats?.high ?? 0) / totalChecks) * 100) : 0;

  return (
    <section
      aria-label="Community statistics"
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Community Scam Pulse
        </span>
        <StorageBadge mode={storageMode} />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
            <Activity className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Total Checks
            </p>
            <p className="text-xl font-bold text-slate-900 dark:text-white">
              {stats ? totalChecks.toLocaleString() : "—"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-300">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              High-Risk Rate
            </p>
            <p className="text-xl font-bold text-slate-900 dark:text-white">
              {stats ? `${highPercent}%` : "—"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-300">
            <FileWarning className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Community Reports
            </p>
            <p className="text-xl font-bold text-slate-900 dark:text-white">
              {stats ? stats.totalReports.toLocaleString() : "—"}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
