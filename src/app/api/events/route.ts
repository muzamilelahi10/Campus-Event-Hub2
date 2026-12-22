import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import events from "@/data/events.json";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const RATE_LIMIT = 20; // requests
const RATE_WINDOW_MS = 60_000; // per minute, per IP

const categories = Array.from(new Set(events.map((event) => event.category))) as [string, ...string[]];

// A4 Mitigation 2: every query parameter is validated. Unknown parameters are rejected.
const QuerySchema = z
  .object({
    category: z.enum(categories).optional(),
    q: z.string().trim().min(1).max(100).optional(),
    limit: z.coerce.number().int().min(1).max(50).optional(),
  })
  .strict();

export async function GET(request: NextRequest) {
  const rl = rateLimit(`events:${clientIp(request)}`, RATE_LIMIT, RATE_WINDOW_MS);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Try again later." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } },
    );
  }

  const parsed = QuerySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid query parameters",
        issues: parsed.error.issues.map((issue) => ({
          field: issue.path.join(".") || "(query)",
          message: issue.message,
        })),
      },
      { status: 400 },
    );
  }

  const { category, q, limit } = parsed.data;
  let result = events;
  if (category) result = result.filter((event) => event.category === category);
  if (q) {
    const term = q.toLowerCase();
    result = result.filter((event) => `${event.title} ${event.location} ${event.description}`.toLowerCase().includes(term));
  }
  if (limit) result = result.slice(0, limit);

  return NextResponse.json(
    {
      count: result.length,
      siteName: process.env.CAMPUS_EVENT_SITE_NAME ?? "Campus Event Hub",
      events: result,
    },
    { headers: { "X-RateLimit-Limit": String(RATE_LIMIT), "X-RateLimit-Remaining": String(rl.remaining) } },
  );
}
