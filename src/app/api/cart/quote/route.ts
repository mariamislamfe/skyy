import { NextResponse } from "next/server";
import { quote } from "@/lib/orders";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const ip = await clientIp();
  if (!rateLimit(`quote:${ip}`, 60, 60_000).ok) return NextResponse.json({ error: "slow down" }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  const items = Array.isArray(body?.items) ? body.items : [];
  return NextResponse.json(quote(items));
}
