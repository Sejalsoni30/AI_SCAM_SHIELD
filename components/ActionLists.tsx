"use client";

import { CheckCircle2, PhoneCall, XOctagon } from "lucide-react";
import type { Severity } from "@/lib/types";

interface ActionListsProps {
  verdict: Severity;
  doList: string[];
  dontList: string[];
}

export function ActionLists({ verdict, doList, dontList }: ActionListsProps) {
  return (
    <div className="space-y-4">
      {verdict === "high" && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-rose-300 bg-rose-50 p-4 text-rose-950 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-100"
        >
          <PhoneCall className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
          <div className="space-y-1 text-sm">
            <p className="font-bold">Emergency Help (India)</p>
            <p>
              Lost money or shared an OTP/PIN? Call{" "}
              <strong className="font-bold">1930</strong> immediately or report at{" "}
              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline hover:text-rose-700 dark:hover:text-rose-200"
              >
                cybercrime.gov.in
              </a>
              ; inform your bank immediately using the official app or the number on your card.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 dark:border-emerald-900/70 dark:bg-emerald-950/30">
          <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            <h3 className="text-base font-bold">What to do now</h3>
          </div>
          <ul className="mt-3 space-y-2.5 text-sm text-emerald-950 dark:text-emerald-100">
            {doList.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-5 dark:border-rose-900/70 dark:bg-rose-950/30">
          <div className="flex items-center gap-2 text-rose-800 dark:text-rose-300">
            <XOctagon className="h-5 w-5" aria-hidden="true" />
            <h3 className="text-base font-bold">What NOT to do</h3>
          </div>
          <ul className="mt-3 space-y-2.5 text-sm text-rose-950 dark:text-rose-100">
            {dontList.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-600 dark:bg-rose-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
