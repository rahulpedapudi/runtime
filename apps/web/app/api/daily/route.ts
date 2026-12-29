import { NextResponse, type NextRequest } from "next/server";
import { getDaily } from "@runtime/shared/service";

// Server-only: the question bank (with answers) stays in this route's bundle,
// never in the client bundle. Same service implementation as Express.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(req: NextRequest) {
  const result = getDaily(req.nextUrl.searchParams.get("date"));
  return NextResponse.json(result.body, {
    status: result.status,
    headers: { "Cache-Control": "no-store" },
  });
}
