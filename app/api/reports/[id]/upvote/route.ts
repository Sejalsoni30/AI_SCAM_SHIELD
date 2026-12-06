import { NextResponse } from "next/server";
import { runWithStoreFallback } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const trimmedId = id?.trim();

  if (!trimmedId || trimmedId.length > 128) {
    return NextResponse.json({ error: "Invalid report ID." }, { status: 400 });
  }

  try {
    const outcome = await runWithStoreFallback((store) =>
      store.upvoteReport(trimmedId)
    );

    if (!outcome.data) {
      return NextResponse.json({ error: "Report not found." }, { status: 404 });
    }

    return NextResponse.json({
      report: outcome.data,
      storage: outcome.storage,
      degraded: outcome.degraded,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not upvote report right now." },
      { status: 500 }
    );
  }
}
