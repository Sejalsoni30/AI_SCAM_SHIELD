"use client";

import { useMemo, useState } from "react";
import { BookOpen, Search, ShieldCheck } from "lucide-react";
import { ScamCard, type ScamGuideEntry } from "@/components/ScamCard";
import scamsData from "@/data/scams.json";

const SCAMS = scamsData as ScamGuideEntry[];

const CATEGORIES = [
  "All",
  "Banking & UPI",
  "Impersonation & Threats",
  "Jobs & Prizes",
  "Tech & Links",
];

const GOLDEN_RULES = [
  "Never share OTP, CVV, or password with anyone.",
  "You NEVER enter a UPI PIN or scan a QR code to receive money.",
  "Banks, police, and government agencies never demand payments over chat or video calls.",
  "Always verify alerts through the official app or the number on the back of your card.",
  "Pause before panic—urgency and secrecy are the scammer's strongest tools.",
];

export default function LearnPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SCAMS.filter((scam) => {
      const matchesCat = category === "All" || scam.category === category;
      if (!matchesCat) return false;
      if (!q) return true;
      const haystack = [
        scam.title,
        scam.category,
        scam.example,
        ...scam.steps,
        ...scam.redFlags,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, category]);

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/70 dark:text-indigo-300">
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Scam Awareness Guide</span>
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Know the playbook. Stop scams early.
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          Explore the most common digital scams targeting citizens in India and worldwide—how they operate in 3 steps, the red flags to spot, and how to protect yourself.
        </p>
      </section>

      {/* Golden Rules Strip */}
      <section
        aria-label="Five golden safety rules"
        className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 dark:border-emerald-900/70 dark:bg-emerald-950/30"
      >
        <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-base font-bold">5 Golden Rules to Stay Safe</h2>
        </div>
        <ul className="mt-3 grid grid-cols-1 gap-2.5 text-sm text-emerald-950 md:grid-cols-2 dark:text-emerald-100">
          {GOLDEN_RULES.map((rule, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                {i + 1}
              </span>
              <span>{rule}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search scams (e.g. UPI, KYC, AnyDesk, Telegram)..."
            aria-label="Search scam awareness guide"
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  active
                    ? "bg-indigo-600 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Cards Grid or Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            No scam guides matched your search
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Try clearing your search or selecting &ldquo;All&rdquo; categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("All");
            }}
            className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filtered.map((scam) => (
            <ScamCard key={scam.id} scam={scam} />
          ))}
        </div>
      )}
    </div>
  );
}
