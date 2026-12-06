import { afterEach, describe, expect, it, vi } from "vitest";
import { parsePrivateKey } from "@/lib/db/firebaseAdmin";
import { MemoryStore } from "@/lib/db/memoryStore";

vi.mock("firebase-admin/app", () => ({
  getApps: vi.fn(() => []),
  initializeApp: vi.fn(),
  cert: vi.fn((c) => c),
}));

vi.mock("firebase-admin/firestore", () => ({
  getFirestore: vi.fn(() => ({
    collection: vi.fn(),
  })),
  Timestamp: {
    now: () => ({ toDate: () => new Date("2026-12-06T00:00:00.000Z") }),
  },
  FieldValue: {
    increment: (n: number) => n,
  },
}));

describe("parsePrivateKey helper", () => {
  it("converts escaped newlines and strips surrounding double quotes", () => {
    const raw = '"-----BEGIN PRIVATE KEY-----\\nabc\\ndef\\n-----END PRIVATE KEY-----\\n"';
    const parsed = parsePrivateKey(raw);
    expect(parsed).toBe(
      "-----BEGIN PRIVATE KEY-----\nabc\ndef\n-----END PRIVATE KEY-----\n"
    );
  });

  it("returns empty string for undefined input", () => {
    expect(parsePrivateKey(undefined)).toBe("");
    expect(parsePrivateKey("")).toBe("");
  });
});

describe("MemoryStore", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("saves, lists, and deletes checks by sessionId", async () => {
    const store = new MemoryStore([]);

    await store.saveCheck({
      sessionId: "sess-a",
      verdict: "high",
      score: 82,
      scamType: "Fake KYC",
      inputKind: "text",
      snippet: "URGENT SBI KYC...",
    });
    await store.saveCheck({
      sessionId: "sess-b",
      verdict: "low",
      score: 5,
      scamType: "No Obvious Scam Pattern Detected",
      inputKind: "text",
      snippet: "Your OTP is [OTP]...",
    });

    const listA = await store.listChecks("sess-a", 10);
    expect(listA).toHaveLength(1);
    expect(listA[0].scamType).toBe("Fake KYC");

    const deletedCount = await store.deleteChecksBySession("sess-a");
    expect(deletedCount).toBe(1);
    expect(await store.listChecks("sess-a", 10)).toHaveLength(0);
    expect(await store.listChecks("sess-b", 10)).toHaveLength(1);
  });

  it("computes accurate stats and supports report creation + upvoting", async () => {
    const store = new MemoryStore();
    const initialReports = await store.listReports(10);
    expect(initialReports.length).toBe(5);

    const created = await store.createReport({
      category: "UPI Collect / QR Fraud",
      channel: "upi",
      description: "Caller asked me to scan a QR code to receive refund.",
      redactedExample: "Scan QR to receive Rs [OTP]",
    });
    expect(created.upvotes).toBe(0);
    expect(created.status).toBe("visible");

    const upvoted = await store.upvoteReport(created.id);
    expect(upvoted?.upvotes).toBe(1);
    expect(await store.upvoteReport("nonexistent-id")).toBeNull();

    await store.saveCheck({
      sessionId: "sess-1",
      verdict: "high",
      score: 75,
      scamType: "UPI",
      inputKind: "text",
      snippet: "Scan QR...",
    });
    await store.saveCheck({
      sessionId: "sess-1",
      verdict: "low",
      score: 10,
      scamType: "Safe",
      inputKind: "text",
      snippet: "OTP...",
    });

    const stats = await store.getStats();
    expect(stats.totalChecks).toBe(2);
    expect(stats.high).toBe(1);
    expect(stats.low).toBe(1);
    expect(stats.totalReports).toBe(6);
  });

  it("uses local MemoryStore when Firebase env vars are empty", async () => {
    vi.stubEnv("FIREBASE_PROJECT_ID", "");
    vi.stubEnv("FIREBASE_CLIENT_EMAIL", "");
    vi.stubEnv("FIREBASE_PRIVATE_KEY", "");
    const { getStore } = await import("@/lib/db");
    expect(getStore().mode).toBe("local");
  });
});
