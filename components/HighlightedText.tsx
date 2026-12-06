"use client";

import type { RedFlag, Severity } from "@/lib/types";

interface SpanSegment {
  start: number;
  end: number;
  text: string;
  label?: string;
  explanation?: string;
  severity?: Severity;
}

const SEVERITY_PRIORITY: Record<Severity, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

function buildHighlightSegments(
  originalText: string,
  redFlags: RedFlag[]
): SpanSegment[] {
  const candidates: Array<{
    start: number;
    end: number;
    label: string;
    explanation: string;
    severity: Severity;
  }> = [];

  for (const flag of redFlags) {
    for (const m of flag.matches) {
      if (m.start >= 0 && m.end > m.start && m.end <= originalText.length) {
        candidates.push({
          start: m.start,
          end: m.end,
          label: flag.label,
          explanation: flag.explanation,
          severity: flag.severity,
        });
      }
    }
  }

  // Sort by start ascending, then higher severity, then longer span
  candidates.sort(
    (a, b) =>
      a.start - b.start ||
      SEVERITY_PRIORITY[b.severity] - SEVERITY_PRIORITY[a.severity] ||
      b.end - a.end
  );

  // Merge non-overlapping spans safely
  const nonOverlapping: typeof candidates = [];
  let cursor = 0;
  for (const c of candidates) {
    if (c.start >= cursor) {
      nonOverlapping.push(c);
      cursor = c.end;
    }
  }

  const segments: SpanSegment[] = [];
  let pos = 0;
  for (const span of nonOverlapping) {
    if (span.start > pos) {
      segments.push({
        start: pos,
        end: span.start,
        text: originalText.slice(pos, span.start),
      });
    }
    segments.push({
      start: span.start,
      end: span.end,
      text: originalText.slice(span.start, span.end),
      label: span.label,
      explanation: span.explanation,
      severity: span.severity,
    });
    pos = span.end;
  }

  if (pos < originalText.length) {
    segments.push({
      start: pos,
      end: originalText.length,
      text: originalText.slice(pos),
    });
  }

  return segments;
}

export function HighlightedText({
  text,
  redFlags,
}: {
  text: string;
  redFlags: RedFlag[];
}) {
  const segments = buildHighlightSegments(text, redFlags);
  const hasMarks = segments.some((s) => Boolean(s.label));

  return (
    <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Analyzed Input (Red Flags Highlighted)
        </h3>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {hasMarks
            ? "Hover or tap highlighted text for details"
            : "No specific suspicious spans highlighted"}
        </span>
      </div>

      <p className="whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800 sm:text-sm dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
        {segments.map((seg, idx) => {
          if (!seg.label) {
            return <span key={idx}>{seg.text}</span>;
          }

          const markClasses =
            seg.severity === "high"
              ? "bg-rose-200/80 text-rose-950 ring-1 ring-rose-300 dark:bg-rose-900/60 dark:text-rose-100 dark:ring-rose-700"
              : seg.severity === "medium"
                ? "bg-amber-200/80 text-amber-950 ring-1 ring-amber-300 dark:bg-amber-900/60 dark:text-amber-100 dark:ring-amber-700"
                : "bg-slate-200 text-slate-900 ring-1 ring-slate-300 dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-600";

          return (
            <mark
              key={idx}
              title={`${seg.label}: ${seg.explanation}`}
              className={`rounded px-1 py-0.5 font-semibold ${markClasses}`}
            >
              {seg.text}
            </mark>
          );
        })}
      </p>
    </div>
  );
}
