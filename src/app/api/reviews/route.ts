import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

/** New reviews wait for approval in the dashboard before they appear. */
export async function POST(req: Request) {
  const ip = await clientIp();
  if (!rateLimit(`review:${ip}`, 3, 30 * 60_000).ok) return NextResponse.json({ error: "too many reviews — try again later." }, { status: 429 });
  const b = await req.json().catch(() => ({}));
  if (b?.website) return NextResponse.json({ ok: true }); // honeypot
  const productId = Math.trunc(Number(b?.productId));
  const rating = Math.trunc(Number(b?.rating));
  const author = String(b?.author ?? "").trim().slice(0, 60) || "Anonymous";
  const body = String(b?.body ?? "").trim().slice(0, 1500);
  if (!(rating >= 1 && rating <= 5)) return NextResponse.json({ error: "please choose a rating." }, { status: 400 });
  if (body.length < 3) return NextResponse.json({ error: "please write a few words." }, { status: 400 });
  const exists = db().prepare("SELECT id FROM products WHERE id = ? AND status = 'active'").get(productId);
  if (!exists) return NextResponse.json({ error: "product not found" }, { status: 404 });
  db().prepare("INSERT INTO reviews (product_id, author, rating, body, status) VALUES (?,?,?,?, 'pending')").run(productId, author, rating, body);
  return NextResponse.json({ ok: true });
}
