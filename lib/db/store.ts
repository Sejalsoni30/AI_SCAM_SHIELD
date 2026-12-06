import type { CheckRecord, ScamReport, StatsSummary } from "@/lib/types";

export interface Store {
  mode: "cloud" | "local";
  saveCheck(rec: Omit<CheckRecord, "id" | "createdAt">): Promise<CheckRecord>;
  listChecks(sessionId: string, limit: number): Promise<CheckRecord[]>;
  deleteChecksBySession(sessionId: string): Promise<number>;
  getStats(): Promise<StatsSummary>;
  createReport(
    r: Omit<ScamReport, "id" | "createdAt" | "upvotes" | "status">
  ): Promise<ScamReport>;
  listReports(limit: number): Promise<ScamReport[]>;
  upvoteReport(id: string): Promise<ScamReport | null>;
}
