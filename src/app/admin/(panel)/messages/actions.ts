"use server";
import fs from "node:fs";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { UPLOAD_DIR } from "@/lib/uploads";
import type { FormState } from "@/components/admin/forms";

export async function markMessage(_prev: FormState, data: FormData): Promise<FormState> {
  await requireAdmin();
  db().prepare("UPDATE messages SET read = ? WHERE id = ?").run(data.get("read") === "1" ? 1 : 0, Math.trunc(Number(data.get("id"))));
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function deleteMessage(_prev: FormState, data: FormData): Promise<FormState> {
  await requireAdmin();
  const id = Math.trunc(Number(data.get("id")));
  const row = db().prepare("SELECT image FROM messages WHERE id = ?").get(id) as { image: string } | undefined;
  if (!row) return { error: "message not found." };
  db().prepare("DELETE FROM messages WHERE id = ?").run(id);
  // remove the customer's photo too (only files inside the uploads folder)
  if (row.image.startsWith("/media/messages/")) {
    const file = path.join(UPLOAD_DIR, "messages", path.basename(row.image));
    if (file.startsWith(path.join(UPLOAD_DIR, "messages"))) fs.rm(file, { force: true }, () => {});
  }
  revalidatePath("/admin", "layout");
  return { ok: true, message: "deleted." };
}
