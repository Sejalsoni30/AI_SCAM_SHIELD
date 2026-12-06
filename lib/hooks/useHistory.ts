"use client";

import { useCallback, useEffect, useState } from "react";
import type { CheckRecord } from "@/lib/types";

const LOCAL_HISTORY_KEY = "ai-scam-shield:history";

function readLocalHistory(): CheckRecord[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CheckRecord[]) : [];
  } catch {
    return [];
  }
}

function writeLocalHistory(records: CheckRecord[]): void {
  try {
    window.localStorage.setItem(
      LOCAL_HISTORY_KEY,
      JSON.stringify(records.slice(0, 10))
    );
  } catch {
    // Ignore storage quota errors
  }
}

async function fetchSessionHistory(sessionId: string) {
  const res = await fetch(
    `/api/history?sessionId=${encodeURIComponent(sessionId)}`,
    { cache: "no-store" }
  );
  if (!res.ok) {
    throw new Error("Failed to fetch history");
  }
  return (await res.json()) as {
    checks: CheckRecord[];
    storage: "cloud" | "local";
    degraded?: boolean;
  };
}

function mergeWithLocal(
  serverChecks: CheckRecord[],
  sessionId: string
): CheckRecord[] {
  const local = readLocalHistory().filter((c) => c.sessionId === sessionId);
  const mergedMap = new Map<string, CheckRecord>();
  for (const item of [...serverChecks, ...local]) {
    const dedupeKey = `${item.createdAt.slice(0, 19)}:${item.snippet}`;
    if (!mergedMap.has(dedupeKey)) {
      mergedMap.set(dedupeKey, item);
    }
  }
  return Array.from(mergedMap.values())
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 10);
}

export function useHistory(
  sessionId: string,
  onError?: (message: string) => void
) {
  const [checks, setChecks] = useState<CheckRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [storageMode, setStorageMode] = useState<"cloud" | "local">("local");

  const applyServerPayload = useCallback(
    (data: { checks: CheckRecord[]; storage: "cloud" | "local" }) => {
      setStorageMode(data.storage);
      if (data.storage === "local") {
        const merged = mergeWithLocal(data.checks, sessionId);
        setChecks(merged);
        writeLocalHistory(merged);
      } else {
        setChecks(data.checks);
      }
    },
    [sessionId]
  );

  const refresh = useCallback(async () => {
    if (!sessionId) return;
    setLoading(true);
    try {
      const data = await fetchSessionHistory(sessionId);
      applyServerPayload(data);
    } catch {
      const local = readLocalHistory().filter((c) => c.sessionId === sessionId);
      setChecks(local);
      onError?.("Could not load server history; showing saved browser checks.");
    } finally {
      setLoading(false);
    }
  }, [sessionId, applyServerPayload, onError]);

  useEffect(() => {
    if (!sessionId) return;
    let active = true;
    fetchSessionHistory(sessionId)
      .then((data) => {
        if (active) applyServerPayload(data);
      })
      .catch(() => {
        if (active) {
          setChecks(readLocalHistory().filter((c) => c.sessionId === sessionId));
        }
      });
    return () => {
      active = false;
    };
  }, [sessionId, applyServerPayload]);

  const addLocalCheck = useCallback(
    (record: CheckRecord, storage: "cloud" | "local") => {
      setStorageMode(storage);
      setChecks((prev) => {
        const next = [record, ...prev].slice(0, 10);
        if (storage === "local") {
          writeLocalHistory(next);
        }
        return next;
      });
    },
    []
  );

  const deleteHistory = useCallback(async () => {
    if (!sessionId) return;
    try {
      const res = await fetch(
        `/api/history?sessionId=${encodeURIComponent(sessionId)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        throw new Error("Delete failed");
      }
      setChecks([]);
      try {
        window.localStorage.removeItem(LOCAL_HISTORY_KEY);
      } catch {
        // ignore
      }
    } catch {
      onError?.("Could not clear remote history right now.");
    }
  }, [sessionId, onError]);

  return {
    checks,
    loading,
    storageMode,
    setStorageMode,
    refresh,
    addLocalCheck,
    deleteHistory,
  };
}
