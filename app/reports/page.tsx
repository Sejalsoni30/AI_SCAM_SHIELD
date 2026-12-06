"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { useSearchParams } from "next/navigation";
import { AlertCircle, Flag, RefreshCw } from "lucide-react";
import { ReportCard } from "@/components/ReportCard";
import { ReportForm } from "@/components/ReportForm";
import { StatsStrip } from "@/components/StatsStrip";
import { useToast } from "@/components/Toast";
import type { ScamReport, StatsSummary } from "@/lib/types";

const UPVOTED_KEY = "ai-scam-shield:upvoted-reports";
const UPVOTED_EVENT = "ai-scam-shield:upvoted-change";
const EMPTY_UPVOTES_JSON = "[]";

function getUpvotedRaw(): string {
  try {
    return window.localStorage.getItem(UPVOTED_KEY) ?? EMPTY_UPVOTES_JSON;
  } catch {
    return EMPTY_UPVOTES_JSON;
  }
}

function subscribeUpvoted(cb: () => void): () => void {
  window.addEventListener(UPVOTED_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(UPVOTED_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

function saveUpvotedIds(ids: Set<string>): void {
  try {
    window.localStorage.setItem(UPVOTED_KEY, JSON.stringify(Array.from(ids)));
  } catch {
    // ignore
  }
  window.dispatchEvent(new Event(UPVOTED_EVENT));
}

async function loadReportsAndStats() {
  const [reportsRes, statsRes] = await Promise.all([
    fetch("/api/reports", { cache: "no-store" }),
    fetch("/api/stats", { cache: "no-store" }),
  ]);

  if (!reportsRes.ok) {
    throw new Error("Could not load community reports.");
  }

  const reportsJson = (await reportsRes.json()) as {
    reports: ScamReport[];
    storage: "cloud" | "local";
  };

  let stats: StatsSummary | null = null;
  if (statsRes.ok) {
    const statsJson = (await statsRes.json()) as { stats: StatsSummary };
    stats = statsJson.stats;
  }

  return {
    reports: reportsJson.reports,
    storage: reportsJson.storage,
    stats,
  };
}

function ReportsContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") ?? undefined;
  const { showToast } = useToast();

  const [reports, setReports] = useState<ScamReport[]>([]);
  const [stats, setStats] = useState<StatsSummary | null>(null);
  const [storageMode, setStorageMode] = useState<"cloud" | "local">("local");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const upvotedRaw = useSyncExternalStore(
    subscribeUpvoted,
    getUpvotedRaw,
    () => EMPTY_UPVOTES_JSON
  );
  const upvotedIds = new Set<string>(JSON.parse(upvotedRaw) as string[]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await loadReportsAndStats();
      setReports(data.reports);
      setStorageMode(data.storage);
      if (data.stats) setStats(data.stats);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to load community reports.";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    loadReportsAndStats()
      .then((data) => {
        if (!active) return;
        setReports(data.reports);
        setStorageMode(data.storage);
        if (data.stats) setStats(data.stats);
      })
      .catch((err) => {
        if (!active) return;
        const msg =
          err instanceof Error
            ? err.message
            : "Failed to load community reports.";
        setError(msg);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleCreated = (newReport: ScamReport, storage: "cloud" | "local") => {
    setStorageMode(storage);
    setReports((prev) => [newReport, ...prev]);
    setStats((prev) =>
      prev ? { ...prev, totalReports: prev.totalReports + 1 } : prev
    );
  };

  const handleUpvote = async (id: string) => {
    if (upvotedIds.has(id)) return;

    const nextUpvoted = new Set(upvotedIds);
    nextUpvoted.add(id);
    saveUpvotedIds(nextUpvoted);
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, upvotes: r.upvotes + 1 } : r))
    );

    try {
      const res = await fetch(`/api/reports/${encodeURIComponent(id)}/upvote`, {
        method: "POST",
      });
      if (!res.ok) {
        throw new Error("Upvote failed");
      }
      const data = (await res.json()) as { report: ScamReport };
      setReports((prev) =>
        prev.map((r) => (r.id === id ? data.report : r))
      );
    } catch {
      const reverted = new Set(nextUpvoted);
      reverted.delete(id);
      saveUpvotedIds(reverted);
      setReports((prev) =>
        prev.map((r) =>
          r.id === id ? { ...r, upvotes: Math.max(0, r.upvotes - 1) } : r
        )
      );
      showToast("Could not register upvote. Please try again.", "error");
    }
  };

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/70 dark:text-indigo-300">
          <Flag className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Community Scam Reports</span>
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Crowdsourced Scam Alerts
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          See what scams are circulating right now, confirm sightings to warn others, and share redacted examples safely.
        </p>
      </section>

      <StatsStrip stats={stats} storageMode={storageMode} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ReportForm
            key={initialCategory ?? "default"}
            initialCategory={initialCategory}
            onCreated={handleCreated}
          />
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Recent Reports ({reports.length})
            </h2>
            <button
              type="button"
              onClick={() => void fetchData()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Refresh</span>
            </button>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center dark:border-rose-900 dark:bg-rose-950/40">
              <AlertCircle
                className="mx-auto h-7 w-7 text-rose-600 dark:text-rose-400"
                aria-hidden="true"
              />
              <p className="mt-2 text-sm font-semibold text-rose-900 dark:text-rose-100">
                {error}
              </p>
              <button
                type="button"
                onClick={() => void fetchData()}
                className="mt-3 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Try again
              </button>
            </div>
          ) : reports.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
              <p className="text-base font-semibold text-slate-900 dark:text-white">
                No community reports yet
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Be the first to report a suspicious message using the form.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {reports.map((report) => (
                <ReportCard
                  key={report.id}
                  report={report}
                  upvoted={upvotedIds.has(report.id)}
                  onUpvote={(id) => void handleUpvote(id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ReportsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-slate-500">
          Loading community reports...
        </div>
      }
    >
      <ReportsContent />
    </Suspense>
  );
}
