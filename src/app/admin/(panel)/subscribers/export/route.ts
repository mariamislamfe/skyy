import { adminOrNull } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await adminOrNull())) return new Response("unauthorized", { status: 401 });
  const rows = db().prepare("SELECT email, created_at FROM subscribers ORDER BY id").all() as { email: string; created_at: string }[];
  // neutralise spreadsheet formulas (=, +, -, @) in user-supplied cells
  const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? "'" + v : v).replace(/"/g, '""')}"`;
  const csv = ["email,joined", ...rows.map((r) => `${cell(r.email)},${cell(r.created_at)}`)].join("\r\n");
  return new Response("﻿" + csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="skky-subscribers.csv"`,
      "cache-control": "no-store",
    },
  });
}
