import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i;

export async function POST(req: Request) {
  const ip = await clientIp();
  if (!rateLimit(`sub:${ip}`, 5, 10 * 60_000).ok) return NextResponse.json({ error: "too many tries, wait a few minutes." }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  const email = String(body?.email ?? "").trim().toLowerCase();
  if (!EMAIL.test(email) || email.length > 120) return NextResponse.json({ error: "that email doesn’t look right." }, { status: 400 });
  db().prepare("INSERT OR IGNORE INTO subscribers (email) VALUES (?)").run(email);
  return NextResponse.json({ ok: true });
}
