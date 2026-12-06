"use client";

import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Cpu,
  ShieldAlert,
} from "lucide-react";
import type { Severity } from "@/lib/types";
import { StorageBadge } from "./StorageBadge";

interface RiskGaugeProps {
  score: number;
  verdict: Severity;
  scamType: string;
  source: "rules" | "ai+rules";
  inputKind: "text" | "url";
  storageMode: "cloud" | "local";
}

export function RiskGauge({
  score,
  verdict,
  scamType,
  source,
  inputKind,
  storageMode,
}: RiskGaugeProps) {
  const clamped = Math.max(0, Math.min(100, score));
  // Semicircle arc length = pi * r = ~251.3 for r=80
  const radius = 72;
  const circumference = Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  const config =
    verdict === "high"
      ? {
          label: "High Risk",
          stroke: "#e11d48",
          badgeBg:
            "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/70 dark:text-rose-200 dark:border-rose-800",
          Icon: ShieldAlert,
        }
      : verdict === "medium"
        ? {
            label: "Medium Risk",
            stroke: "#d97706",
            badgeBg:
              "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-800",
            Icon: AlertTriangle,
          }
        : {
            label: "Low Risk",
            stroke: "#059669",
            badgeBg:
              "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-800",
            Icon: CheckCircle2,
          };

  const VerdictIcon = config.Icon;

  return (
    <div className="flex flex-col items-center justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:p-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="relative flex flex-col items-center">
        <svg
          viewBox="0 0 180 105"
          className="h-28 w-44"
          role="img"
          aria-label={`Risk score ${clamped} out of 100, ${config.label}`}
        >
          <path
            d="M 18 90 A 72 72 0 0 1 162 90"
            fill="none"
            stroke="currentColor"
            className="text-slate-200 dark:text-slate-800"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M 18 90 A 72 72 0 0 1 162 90"
            fill="none"
            stroke={config.stroke}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-500 ease-out"
          />
        </svg>
        <div className="-mt-11 text-center">
          <span className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {clamped}
          </span>
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
            /100
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col items-center gap-2.5 text-center sm:items-start sm:text-left">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-bold ${config.badgeBg}`}
          >
            <VerdictIcon className="h-4 w-4" aria-hidden="true" />
            <span>{config.label}</span>
          </span>

          <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
            {source === "ai+rules" ? (
              <>
                <Bot className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
                <span>AI-enhanced</span>
              </>
            ) : (
              <>
                <Cpu className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
                <span>Rule-based</span>
              </>
            )}
          </span>

          <StorageBadge mode={storageMode} />
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Detected Category ({inputKind === "url" ? "URL" : "Message"})
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {scamType}
          </h2>
        </div>
      </div>
    </div>
  );
}
