import { NextResponse } from "next/server";
import { runWithStoreFallback } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  try {
    const outcome = await runWithStoreFallback((store) => store.getStats());
    return NextResponse.json({
      stats: outcome.data,
      storage: outcome.storage,
      degraded: outcome.degraded,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to load community statistics right now." },
      { status: 500 }
    );
  }
}
