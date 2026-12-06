import { NextResponse } from "next/server";
import { z } from "zod";
import { runWithStoreFallback } from "@/lib/db";
import { redactText } from "@/lib/db/redact";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

export const runtime = "nodejs";

const LINK_IN_DESCRIPTION_RE =
  /(?:https?:\/\/|www\.|[a-z0-9-]+\.(?:com|in|org|net|xyz|top|click|ly|co|io)\b)/i;

const CreateReportSchema = z.object({
  category: z.string().trim().min(2, "Please select a scam category.").max(100),
  channel: z.enum(["sms", "whatsapp", "email", "call", "upi", "other"]),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters.")
    .max(600, "Description must be 600 characters or fewer.")
    .refine(
      (val) => !LINK_IN_DESCRIPTION_RE.test(val),
      "Please do not include links in the description. Put suspicious message samples in the Example field so links are safely redacted."
    ),
  example: z.string().trim().max(1000).optional().default(""),
  website: z.string().optional().default(""),
});

export async function GET() {
  try {
    const outcome = await runWithStoreFallback((store) =>
      store.listReports(50)
    );
    return NextResponse.json({
      reports: outcome.data,
      storage: outcome.storage,
      degraded: outcome.degraded,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to load community reports right now." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit("reports", ip, 5, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many reports submitted. Please wait ${limit.retryAfterSec}s.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSec) },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const parsed = CreateReportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid report submission." },
      { status: 400 }
    );
  }

  // Honeypot check: bots that fill hidden `website` field are rejected
  if (parsed.data.website.trim().length > 0) {
    return NextResponse.json(
      { error: "Report rejected by spam filter." },
      { status: 400 }
    );
  }

  const redactedExample = parsed.data.example
    ? redactText(parsed.data.example).slice(0, 400)
    : "";

  try {
    const outcome = await runWithStoreFallback((store) =>
      store.createReport({
        category: parsed.data.category,
        channel: parsed.data.channel,
        description: parsed.data.description,
        redactedExample,
      })
    );

    return NextResponse.json(
      {
        report: outcome.data,
        storage: outcome.storage,
        degraded: outcome.degraded,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not save report right now. Please try again." },
      { status: 500 }
    );
  }
}
