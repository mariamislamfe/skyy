import { NextResponse } from "next/server";
import { presetById } from "@/lib/seasons/presets";
import { resolvedSeason } from "@/lib/settings";

export const dynamic = "force-dynamic";

/** Public, read-only: the look of one season (used by the dashboard's preview links). */
export async function GET(_req: Request, ctx: RouteContext<"/api/seasons/[id]">) {
  const { id } = await ctx.params;
  if (!presetById(id)) return NextResponse.json({ error: "unknown season" }, { status: 404 });
  return NextResponse.json(resolvedSeason(id));
}
