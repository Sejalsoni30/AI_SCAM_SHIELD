"use client";

import { Cloud, Database } from "lucide-react";

export function StorageBadge({
  mode,
}: {
  mode: "cloud" | "local";
}) {
  const isCloud = mode === "cloud";

  return (
    <span
      title={
        isCloud
          ? "Connected to Firebase Firestore (only redacted snippets are saved)."
          : "Running in local demo mode without Firebase credentials. History is mirrored in your browser."
      }
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        isCloud
          ? "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200"
          : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
      }`}
    >
      {isCloud ? (
        <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <Database className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      <span>{isCloud ? "Cloud storage" : "Local mode (demo)"}</span>
    </span>
  );
}
