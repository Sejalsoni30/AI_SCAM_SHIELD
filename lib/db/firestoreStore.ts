import {
  FieldValue,
  Timestamp,
  type DocumentData,
  type Firestore,
} from "firebase-admin/firestore";
import type { CheckRecord, ScamReport, StatsSummary } from "@/lib/types";
import { getFirestoreDb } from "./firebaseAdmin";
import type { Store } from "./store";

const CHECKS_COLLECTION = "scam_checks";
const REPORTS_COLLECTION = "scam_reports";

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (
    value &&
    typeof value === "object" &&
    "toDate" in value &&
    typeof (value as { toDate: () => Date }).toDate === "function"
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof value === "string") {
    return value;
  }
  return new Date().toISOString();
}

function docToCheckRecord(id: string, data: DocumentData): CheckRecord {
  return {
    id,
    createdAt: timestampToIso(data.createdAt),
    verdict: data.verdict as CheckRecord["verdict"],
    score: Number(data.score ?? 0),
    scamType: String(data.scamType ?? "Unknown"),
    inputKind: data.inputKind === "url" ? "url" : "text",
    snippet: String(data.snippet ?? ""),
    sessionId: String(data.sessionId ?? ""),
  };
}

function docToScamReport(id: string, data: DocumentData): ScamReport {
  return {
    id,
    createdAt: timestampToIso(data.createdAt),
    category: String(data.category ?? "Other"),
    channel: (data.channel ?? "other") as ScamReport["channel"],
    description: String(data.description ?? ""),
    redactedExample: String(data.redactedExample ?? ""),
    upvotes: Number(data.upvotes ?? 0),
    status: data.status === "hidden" ? "hidden" : "visible",
  };
}

export class FirestoreStore implements Store {
  readonly mode = "cloud" as const;

  private getDb(): Firestore {
    const db = getFirestoreDb();
    if (!db) {
      throw new Error("Firestore is not configured");
    }
    return db;
  }

  async saveCheck(
    rec: Omit<CheckRecord, "id" | "createdAt">
  ): Promise<CheckRecord> {
    const db = this.getDb();
    const now = Timestamp.now();
    const docRef = await db.collection(CHECKS_COLLECTION).add({
      sessionId: rec.sessionId,
      verdict: rec.verdict,
      score: rec.score,
      scamType: rec.scamType,
      inputKind: rec.inputKind,
      snippet: rec.snippet,
      createdAt: now,
    });

    return {
      ...rec,
      id: docRef.id,
      createdAt: now.toDate().toISOString(),
    };
  }

  async listChecks(sessionId: string, limit: number): Promise<CheckRecord[]> {
    const db = this.getDb();
    const snap = await db
      .collection(CHECKS_COLLECTION)
      .where("sessionId", "==", sessionId)
      .limit(50)
      .get();

    const records = snap.docs.map((doc) =>
      docToCheckRecord(doc.id, doc.data())
    );
    records.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return records.slice(0, limit);
  }

  async deleteChecksBySession(sessionId: string): Promise<number> {
    const db = this.getDb();
    const snap = await db
      .collection(CHECKS_COLLECTION)
      .where("sessionId", "==", sessionId)
      .get();

    if (snap.empty) {
      return 0;
    }

    const docs = snap.docs;
    let deleted = 0;

    for (let i = 0; i < docs.length; i += 400) {
      const chunk = docs.slice(i, i + 400);
      const batch = db.batch();
      for (const doc of chunk) {
        batch.delete(doc.ref);
      }
      await batch.commit();
      deleted += chunk.length;
    }

    return deleted;
  }

  async getStats(): Promise<StatsSummary> {
    const db = this.getDb();
    const checksCol = db.collection(CHECKS_COLLECTION);
    const reportsCol = db.collection(REPORTS_COLLECTION);

    const [totalSnap, highSnap, mediumSnap, lowSnap, reportsSnap] =
      await Promise.all([
        checksCol.count().get(),
        checksCol.where("verdict", "==", "high").count().get(),
        checksCol.where("verdict", "==", "medium").count().get(),
        checksCol.where("verdict", "==", "low").count().get(),
        reportsCol.where("status", "==", "visible").count().get(),
      ]);

    return {
      totalChecks: totalSnap.data().count,
      high: highSnap.data().count,
      medium: mediumSnap.data().count,
      low: lowSnap.data().count,
      totalReports: reportsSnap.data().count,
    };
  }

  async createReport(
    r: Omit<ScamReport, "id" | "createdAt" | "upvotes" | "status">
  ): Promise<ScamReport> {
    const db = this.getDb();
    const now = Timestamp.now();
    const payload = {
      category: r.category,
      channel: r.channel,
      description: r.description,
      redactedExample: r.redactedExample,
      upvotes: 0,
      status: "visible" as const,
      createdAt: now,
    };

    const docRef = await db.collection(REPORTS_COLLECTION).add(payload);
    return {
      id: docRef.id,
      createdAt: now.toDate().toISOString(),
      category: r.category,
      channel: r.channel,
      description: r.description,
      redactedExample: r.redactedExample,
      upvotes: 0,
      status: "visible",
    };
  }

  async listReports(limit: number): Promise<ScamReport[]> {
    const db = this.getDb();
    const snap = await db
      .collection(REPORTS_COLLECTION)
      .orderBy("createdAt", "desc")
      .limit(50)
      .get();

    return snap.docs
      .map((doc) => docToScamReport(doc.id, doc.data()))
      .filter((r) => r.status === "visible")
      .slice(0, limit);
  }

  async upvoteReport(id: string): Promise<ScamReport | null> {
    const db = this.getDb();
    const docRef = db.collection(REPORTS_COLLECTION).doc(id);
    const existing = await docRef.get();
    if (!existing.exists) {
      return null;
    }

    await docRef.update({
      upvotes: FieldValue.increment(1),
    });

    const updated = await docRef.get();
    if (!updated.exists) {
      return null;
    }
    return docToScamReport(updated.id, updated.data() ?? {});
  }
}
