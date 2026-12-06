"use client";

import { Clock, ThumbsUp } from "lucide-react";
import type { ReportChannel, ScamReport } from "@/lib/types";

const CHANNEL_LABELS: Record<ReportChannel, string> = {
  sms: "SMS",
  whatsapp: "WhatsApp",
  email: "Email",
  call: "Phone / Video Call",
  upi: "UPI App",
  other: "Other",
};

function formatDate(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60_000));
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

interface ReportCardProps {
  report: ScamReport;
  upvoted: boolean;
  onUpvote: (id: string) => void;
}

export function ReportCard({ report, upvoted, onUpvote }: ReportCardProps) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-950/70 dark:text-rose-300">
            {report.category}
          </span>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {CHANNEL_LABELS[report.channel] ?? report.channel}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
            <Clock className="h-3 w-3" aria-hidden="true" />
            {formatDate(report.createdAt)}
          </span>
        </div>

        <button
          type="button"
          disabled={upvoted}
          onClick={() => onUpvote(report.id)}
          aria-pressed={upvoted}
          aria-label={
            upvoted
              ? `Upvoted (${report.upvotes})`
              : `Confirm seeing this scam (${report.upvotes})`
          }
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
            upvoted
              ? "border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          }`}
        >
          <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{upvoted ? "Seen too" : "Seen this"}</span>
          <span className="font-mono">({report.upvotes})</span>
        </button>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
        {report.description}
      </p>

      {report.redactedExample && (
        <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Redacted Example
          </p>
          <p className="mt-1 font-mono text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {report.redactedExample}
          </p>
        </div>
      )}
    </article>
  );
}
