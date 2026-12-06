import { NextResponse } from "next/server";
import { z } from "zod";
import { runWithStoreFallback } from "@/lib/db";

export const runtime = "nodejs";

const SessionQuerySchema = z
  .string()
  .trim()
  .min(4, "Missing or invalid sessionId.")
  .max(128, "Invalid sessionId.");

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = SessionQuerySchema.safeParse(searchParams.get("sessionId"));

  if (!parsed.success) {
    return NextResponse.json(
      { error: "A valid sessionId query parameter is required." },
      { status: 400 }
    );
  }

  try {
    const outcome = await runWithStoreFallback((store) =>
      store.listChecks(parsed.data, 10)
    );
    return NextResponse.json({
      checks: outcome.data,
      storage: outcome.storage,
      degraded: outcome.degraded,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to load check history right now." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = SessionQuerySchema.safeParse(searchParams.get("sessionId"));

  if (!parsed.success) {
    return NextResponse.json(
      { error: "A valid sessionId query parameter is required." },
      { status: 400 }
    );
  }

  try {
    const outcome = await runWithStoreFallback((store) =>
      store.deleteChecksBySession(parsed.data)
    );
    return NextResponse.json({
      deleted: outcome.data,
      storage: outcome.storage,
      degraded: outcome.degraded,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to delete history right now." },
      { status: 500 }
    );
  }
}
