"use client";

import { Eraser, Loader2, Lock, SearchCheck } from "lucide-react";

interface AnalyzerFormProps {
  value: string;
  onChange: (val: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  loading: boolean;
}

const MAX_CHARS = 4000;

export function AnalyzerForm({
  value,
  onChange,
  onSubmit,
  onClear,
  loading,
}: AnalyzerFormProps) {
  const charCount = value.length;
  const canSubmit = value.trim().length > 0 && charCount <= MAX_CHARS && !loading;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (canSubmit) onSubmit();
      }}
      className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor="scam-input"
          className="text-sm font-semibold text-slate-900 dark:text-slate-100"
        >
          Paste suspicious SMS, WhatsApp, email, UPI request, or URL
        </label>
        <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
          <Lock className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          We store only a redacted snippet and the verdict, never your full message.
        </span>
      </div>

      <textarea
        id="scam-input"
        rows={5}
        maxLength={MAX_CHARS}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Example: URGENT: Your SBI KYC is suspended! Click https://bit.ly/sbi-kyc or share your OTP..."
        className="w-full rounded-xl border border-slate-300 bg-slate-50/70 p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-950"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span
          className={`text-xs font-mono ${
            charCount > 3800
              ? "text-amber-600 dark:text-amber-400"
              : "text-slate-500 dark:text-slate-400"
          }`}
        >
          {charCount.toLocaleString()} / {MAX_CHARS.toLocaleString()} chars
        </span>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClear}
            disabled={loading || value.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Eraser className="h-4 w-4" aria-hidden="true" />
            <span>Clear</span>
          </button>

          <button
            type="submit"
            disabled={!canSubmit}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:focus:ring-offset-slate-900"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <SearchCheck className="h-4 w-4" aria-hidden="true" />
                <span>Analyze</span>
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
