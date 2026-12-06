"use client";

import { useState } from "react";
import { Loader2, Lock, Send } from "lucide-react";
import type { ReportChannel, ScamReport } from "@/lib/types";
import { useToast } from "./Toast";

const CATEGORY_OPTIONS = [
  "Fake KYC / Bank Block Phishing",
  "UPI Collect / QR Fraud",
  "Task / Work-From-Home Job Scam",
  "Digital Arrest / Authority Impersonation",
  "Fake Courier / Customs Parcel Scam",
  "Remote Access / Malware APK Scam",
  "Lottery / Cashback Prize Scam",
  "OTP / Credential Harvesting Scam",
  "Electricity Bill Disconnection Threat",
  "Instant Loan App Harassment",
  "Other",
];

function resolveInitialCategory(initialCategory?: string): string {
  if (!initialCategory) return CATEGORY_OPTIONS[0];
  const match = CATEGORY_OPTIONS.find(
    (c) => c.toLowerCase() === initialCategory.toLowerCase()
  );
  return match ?? CATEGORY_OPTIONS[0];
}

interface ReportFormProps {
  initialCategory?: string;
  onCreated: (report: ScamReport, storage: "cloud" | "local") => void;
}

export function ReportForm({ initialCategory, onCreated }: ReportFormProps) {
  const { showToast } = useToast();
  const [category, setCategory] = useState<string>(() =>
    resolveInitialCategory(initialCategory)
  );
  const [channel, setChannel] = useState<ReportChannel>("sms");
  const [description, setDescription] = useState("");
  const [example, setExample] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (description.trim().length < 10) {
      showToast("Please describe what happened (at least 10 characters).", "error");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          channel,
          description: description.trim(),
          example: example.trim(),
          website,
        }),
      });

      const data = (await res.json()) as {
        report?: ScamReport;
        storage?: "cloud" | "local";
        error?: string;
      };

      if (!res.ok || !data.report) {
        throw new Error(data.error || "Could not submit report.");
      }

      onCreated(data.report, data.storage ?? "local");
      setDescription("");
      setExample("");
      showToast("Thank you! Your redacted scam report is now live.", "success");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to submit report.";
      showToast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Report a Scam Attempt
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Warn others about active scam tactics. Never put personal info or URLs in the description.
        </p>
      </div>

      {/* Honeypot field hidden from real users */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="report-website">Website</label>
        <input
          id="report-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="report-category"
            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Scam Category
          </label>
          <select
            id="report-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {CATEGORY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="report-channel"
            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Channel
          </label>
          <select
            id="report-channel"
            value={channel}
            onChange={(e) => setChannel(e.target.value as ReportChannel)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="sms">SMS</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="upi">UPI App</option>
            <option value="call">Phone / Video Call</option>
            <option value="email">Email</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="report-description"
          className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          What happened? (Do not include URLs here)
        </label>
        <textarea
          id="report-description"
          rows={3}
          required
          minLength={10}
          maxLength={600}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Example: Caller pretended to be from electricity board and asked me to download AnyDesk to avoid disconnection."
          className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
      </div>

      <div>
        <div className="mb-1 flex flex-wrap items-center justify-between gap-1">
          <label
            htmlFor="report-example"
            className="text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Example Message (optional)
          </label>
          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-400">
            <Lock className="h-3 w-3" aria-hidden="true" />
            Auto-redacted server-side (phones, OTPs, UPI IDs &amp; link paths removed)
          </span>
        </div>
        <textarea
          id="report-example"
          rows={2}
          maxLength={1000}
          value={example}
          onChange={(e) => setExample(e.target.value)}
          placeholder="Optional: paste the suspicious text you received..."
          className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Submitting...</span>
          </>
        ) : (
          <>
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Submit Community Report</span>
          </>
        )}
      </button>
    </form>
  );
}
