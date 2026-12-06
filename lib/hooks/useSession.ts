"use client";

import { useSyncExternalStore } from "react";

const SESSION_KEY = "ai-scam-shield:session-id";
let cachedClientSessionId: string | null = null;

function generateUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `sess-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function getClientSnapshot(): string {
  if (cachedClientSessionId) return cachedClientSessionId;
  try {
    let existing = window.localStorage.getItem(SESSION_KEY);
    if (!existing || existing.length < 4) {
      existing = generateUuid();
      window.localStorage.setItem(SESSION_KEY, existing);
    }
    cachedClientSessionId = existing;
    return existing;
  } catch {
    cachedClientSessionId = generateUuid();
    return cachedClientSessionId;
  }
}

function subscribe(): () => void {
  return () => {};
}

export function useSession(): string {
  return useSyncExternalStore(subscribe, getClientSnapshot, () => "");
}
