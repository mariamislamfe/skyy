import fs from "node:fs/promises";
import path from "node:path";
import { UPLOAD_DIR } from "@/lib/uploads";
import { getAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Serves files uploaded from the dashboard. Contact attachments are admin-only. */
export async function GET(_req: Request, ctx: RouteContext<"/media/[...path]">) {
  const { path: parts } = await ctx.params;
  if (!parts?.length || parts.some((p) => !/^[a-z0-9._-]+$/i.test(p) || p.startsWith("."))) return new Response("Not found", { status: 404 });
  if (parts[0] === "messages" && !(await getAdmin())) return new Response("Not found", { status: 404 });
  const file = path.join(UPLOAD_DIR, ...parts);
  if (!file.startsWith(UPLOAD_DIR + path.sep) || !file.endsWith(".webp")) return new Response("Not found", { status: 404 });
  try {
    const data = await fs.readFile(file);
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": parts[0] === "messages" ? "private, no-store" : "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
