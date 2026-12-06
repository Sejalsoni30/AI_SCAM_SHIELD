"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  History,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import type { CheckRecord, Severity } from "@/lib/types";

interface HistoryPanelProps {
  checks: CheckRecord[];
  loading: boolean;
  onDeleteAll: () => void;
}

function formatTimeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60_000));
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function VerdictChip({ verdict, score }: { verdict: Severity; score: number }) {
  if (verdict === "high") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800 dark:bg-rose-950 dark:text-rose-200">
        <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
        High ({score})
      </span>
    );
  }
  if (verdict === "medium") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-200">
        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
        Medium ({score})
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
      Low ({score})
    </span>
  );
}

export function HistoryPanel({
  checks,
  loading,
  onDeleteAll,
}: HistoryPanelProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <section
      aria-label="Recent checks history"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Recent Checks (Redacted)
          </h2>
        </div>

        {checks.length > 0 && (
          <button
            type="button"
            onClick={onDeleteAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 dark:border-slate-700 dark:text-slate-300 dark:hover:border-rose-800 dark:hover:bg-rose-950/60 dark:hover:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Delete my history</span>
          </button>
        )}
      </div>

      {loading && checks.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
          Loading recent checks...
        </p>
      ) : checks.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-6 text-center dark:border-slate-800">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            No checks yet in this session
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Paste a suspicious message above or click a sample case to see redacted check history here.
          </p>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {checks.map((item) => {
            const expanded = selectedId === item.id;
            return (
              <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedId(expanded ? null : item.id)
                  }
                  className="w-full rounded-xl p-2 text-left transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:hover:bg-slate-800/60"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <VerdictChip verdict={item.verdict} score={item.score} />
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {item.scamType}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {formatTimeAgo(item.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 font-mono text-xs text-slate-600 dark:text-slate-400">
                    {item.snippet}
                  </p>
                  {expanded && (
                    <div className="mt-2 rounded-lg bg-slate-100 p-2.5 text-xs text-slate-700 dark:bg-slate-950 dark:text-slate-300">
                      <span className="font-semibold">
                        Redacted snippet ({item.inputKind.toUpperCase()}):
                      </span>{" "}
                      {item.snippet}
                    </div>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
