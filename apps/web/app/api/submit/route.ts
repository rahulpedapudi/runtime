import { NextResponse, type NextRequest } from "next/server";
import { submitDaily } from "@runtime/shared/service";

// Server-only: final score is recomputed here, never trusted from the client.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const payload = await req.json().catch(() => null);
  const result = submitDaily(payload);
  return NextResponse.json(result.body, {
    status: result.status,
    headers: { "Cache-Control": "no-store" },
  });
}
