import { NextResponse, type NextRequest } from "next/server";
import { checkDaily } from "@runtime/shared/service";

// Server-only: answers are revealed only after a tap, from this route.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const payload = await req.json().catch(() => null);
  const result = checkDaily(payload);
  return NextResponse.json(result.body, {
    status: result.status,
    headers: { "Cache-Control": "no-store" },
  });
}
