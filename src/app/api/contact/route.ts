import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { saveImage } from "@/lib/uploads";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const ip = await clientIp();
  if (!rateLimit(`contact:${ip}`, 4, 15 * 60_000).ok) return NextResponse.json({ error: "too many messages — please wait a few minutes." }, { status: 429 });
  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "bad request" }, { status: 400 });
  const s = (k: string, max: number) => String(form.get(k) ?? "").trim().slice(0, max);
  const name = s("name", 80);
  const email = s("email", 120).toLowerCase();
  const orderNumber = s("order", 20);
  const body = s("message", 2000);
  if (s("website", 100)) return NextResponse.json({ ok: true }); // honeypot
  if (name.length < 2) return NextResponse.json({ error: "please enter your name.", field: "name" }, { status: 400 });
  if (!/^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i.test(email)) return NextResponse.json({ error: "please enter a valid email.", field: "email" }, { status: 400 });
  if (body.length < 10) return NextResponse.json({ error: "please tell us a bit more (10+ characters).", field: "message" }, { status: 400 });

  let image = "";
  const file = form.get("image");
  if (file && typeof file === "object" && (file as File).size > 0) {
    const saved = await saveImage(file as File, { maxBytes: 6 * 1024 * 1024, maxSide: 1600, folder: "messages" });
    if ("error" in saved) return NextResponse.json({ error: saved.error, field: "image" }, { status: 400 });
    image = saved.url;
  }
  db().prepare("INSERT INTO messages (name, email, order_number, body, image) VALUES (?,?,?,?,?)").run(name, email, orderNumber, body, image);
  return NextResponse.json({ ok: true });
}
