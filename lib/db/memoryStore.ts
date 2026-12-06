import { randomUUID } from "node:crypto";
import { SEED_REPORTS } from "@/data/seedReports";
import type { CheckRecord, ScamReport, StatsSummary } from "@/lib/types";
import type { Store } from "./store";

export class MemoryStore implements Store {
  readonly mode = "local" as const;
  private checks: CheckRecord[] = [];
  private reports: ScamReport[] = [];

  constructor(seedReports: ScamReport[] = SEED_REPORTS) {
    this.reports = seedReports.map((r) => ({ ...r }));
  }

  async saveCheck(
    rec: Omit<CheckRecord, "id" | "createdAt">
  ): Promise<CheckRecord> {
    const record: CheckRecord = {
      ...rec,
      id: randomUUID(),
      createdAt: new Date().toISOString(),
    };
    this.checks.push(record);
    return record;
  }

  async listChecks(sessionId: string, limit: number): Promise<CheckRecord[]> {
    return this.checks
      .filter((c) => c.sessionId === sessionId)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, limit);
  }

  async deleteChecksBySession(sessionId: string): Promise<number> {
    const before = this.checks.length;
    this.checks = this.checks.filter((c) => c.sessionId !== sessionId);
    return before - this.checks.length;
  }

  async getStats(): Promise<StatsSummary> {
    let high = 0;
    let medium = 0;
    let low = 0;
    for (const c of this.checks) {
      if (c.verdict === "high") high += 1;
      else if (c.verdict === "medium") medium += 1;
      else low += 1;
    }

    const totalReports = this.reports.filter(
      (r) => r.status === "visible"
    ).length;

    return {
      totalChecks: this.checks.length,
      high,
      medium,
      low,
      totalReports,
    };
  }

  async createReport(
    r: Omit<ScamReport, "id" | "createdAt" | "upvotes" | "status">
  ): Promise<ScamReport> {
    const report: ScamReport = {
      ...r,
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      upvotes: 0,
      status: "visible",
    };
    this.reports.unshift(report);
    return report;
  }

  async listReports(limit: number): Promise<ScamReport[]> {
    return this.reports
      .filter((r) => r.status === "visible")
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, limit);
  }

  async upvoteReport(id: string): Promise<ScamReport | null> {
    const target = this.reports.find((r) => r.id === id);
    if (!target) {
      return null;
    }
    target.upvotes += 1;
    return { ...target };
  }
}

const globalForMemory = globalThis as typeof globalThis & {
  __scamShieldMemoryStore?: MemoryStore;
};

export function getSharedMemoryStore(): MemoryStore {
  if (!globalForMemory.__scamShieldMemoryStore) {
    globalForMemory.__scamShieldMemoryStore = new MemoryStore();
  }
  return globalForMemory.__scamShieldMemoryStore;
}
