import { Cpu, Database, Lock, ShieldCheck } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/70 dark:text-indigo-300">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>About &amp; Privacy Architecture</span>
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          How AI Scam Shield Protects You
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          AI Scam Shield is a privacy-first digital safety tool built to detect, explain, and prevent SMS, WhatsApp, email, UPI, and phishing link scams—with special coverage for Indian scam patterns and Hinglish lures.
        </p>
      </section>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
            <Cpu className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
            Hybrid Analysis Engine
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Every check first runs through a fast, deterministic heuristic engine (urgency, OTP/PIN requests, UPI collect/QR tricks, lookalike URLs, AnyDesk/APK requests, and false-positive guards). When an optional Gemini or Anthropic API key is configured, an LLM enriches the explanation within an 8-second timeout—and silently falls back to rules on any failure.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
            Redacted Storage Only
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            We never store your full pasted message. Before any check or community example touches storage, phone numbers, emails, OTP/PIN digit runs, Aadhaar/PAN/card numbers, UPI IDs, and URL paths/queries are automatically masked—keeping only a redacted snippet (max 160 characters) and risk verdict.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-600 dark:bg-sky-950 dark:text-sky-300">
            <Database className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
            Server-Only Firestore &amp; Demo Fallback
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Data is stored in Firebase Firestore exclusively through server-side API routes using the Admin SDK; direct browser reads and writes are completely blocked by Firestore security rules. Without Firebase credentials, the app runs seamlessly in Local Demo Mode with browser-mirrored session history.
          </p>
        </div>
      </div>

      <section className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-6 dark:border-indigo-900/70 dark:bg-indigo-950/40">
        <h2 className="text-base font-bold text-indigo-950 dark:text-indigo-100">
          Credits &amp; Emergency Reporting
        </h2>
        <p className="mt-2 text-sm text-indigo-900 dark:text-indigo-200">
          <strong>Built for PromptWars x Sphoorthy Engineering College.</strong>
        </p>
        <p className="mt-2 text-sm text-indigo-900/90 dark:text-indigo-200/90">
          If you have experienced financial cyber fraud in India, call the National Cyber Crime Helpline at <strong>1930</strong> immediately or file a report at{" "}
          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold underline"
          >
            cybercrime.gov.in
          </a>
          .
        </p>
      </section>
    </div>
  );
}
