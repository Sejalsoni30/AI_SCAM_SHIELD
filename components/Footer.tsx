import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white py-8 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
            <ShieldAlert className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <span>AI Scam Shield</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Built for PromptWars x Sphoorthy Engineering College · India Cybercrime Helpline: 1930 · cybercrime.gov.in
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
          <Link href="/" className="hover:text-indigo-600 dark:hover:text-indigo-400">
            Analyzer
          </Link>
          <Link href="/learn" className="hover:text-indigo-600 dark:hover:text-indigo-400">
            Scam Guide
          </Link>
          <Link href="/reports" className="hover:text-indigo-600 dark:hover:text-indigo-400">
            Community Reports
          </Link>
          <Link href="/about" className="hover:text-indigo-600 dark:hover:text-indigo-400">
            Privacy &amp; About
          </Link>
          <a
            href="https://github.com/Sejalsoni30/AI_SCAM_SHIELD.git"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-indigo-600 dark:hover:text-indigo-400"
          >
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
