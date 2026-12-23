import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createOrder, validateOrder } from "@/lib/orders";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const ip = await clientIp();
  if (!rateLimit(`order:${ip}`, 8, 10 * 60_000).ok)
    return NextResponse.json({ ok: false, error: "too many orders from this connection — please wait a few minutes." }, { status: 429 });
  const raw = await req.json().catch(() => null);
  if (!raw || typeof raw !== "object") return NextResponse.json({ ok: false, error: "bad request" }, { status: 400 });
  const { input, error, field } = validateOrder(raw);
  if (!input) return NextResponse.json({ ok: false, error, field }, { status: 400 });
  const result = createOrder(input, ip);
  if (!result.ok) return NextResponse.json(result, { status: 409 });
  if (!result.duplicate) revalidatePath("/", "layout"); // stock may have changed
  return NextResponse.json(result);
}
