import { NextResponse } from "next/server";
import { listProducts, priceRange } from "@/lib/catalog";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const ip = await clientIp();
  if (!rateLimit(`search:${ip}`, 60, 60_000).ok) return NextResponse.json({ results: [] }, { status: 429 });
  const q = (new URL(req.url).searchParams.get("q") || "").trim().toLowerCase().slice(0, 60);
  if (q.length < 2) return NextResponse.json({ results: [] });
  const terms = q.split(/\s+/).filter(Boolean);
  const results = listProducts()
    .map((p) => {
      const hay = [p.title, p.tagline, p.description, p.kind, p.badge, ...Object.values(p.notes).flat()].join(" ").toLowerCase();
      const score = terms.reduce((s, t) => s + (p.title.toLowerCase().includes(t) ? 3 : 0) + (hay.includes(t) ? 1 : 0), 0);
      const allMatch = terms.every((t) => hay.includes(t));
      return { p, score: allMatch ? score : 0 };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map(({ p }) => ({ handle: p.handle, title: p.title, tagline: p.tagline, image: p.images[0]?.src ?? "", from: priceRange(p).min }));
  return NextResponse.json({ results });
}
