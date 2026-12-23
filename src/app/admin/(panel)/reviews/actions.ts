"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import type { FormState } from "@/components/admin/forms";

export async function setReviewStatus(_prev: FormState, data: FormData): Promise<FormState> {
  await requireAdmin();
  const id = Math.trunc(Number(data.get("id")));
  const status = String(data.get("status"));
  if (!["approved", "pending", "hidden"].includes(status)) return { error: "bad status" };
  const res = db().prepare("UPDATE reviews SET status = ? WHERE id = ?").run(status, id);
  if (!res.changes) return { error: "review not found." };
  revalidatePath("/", "layout");
  return { ok: true, message: status === "approved" ? "approved — it’s on the store." : "hidden." };
}

export async function deleteReview(_prev: FormState, data: FormData): Promise<FormState> {
  await requireAdmin();
  const res = db().prepare("DELETE FROM reviews WHERE id = ?").run(Math.trunc(Number(data.get("id"))));
  if (!res.changes) return { error: "review not found." };
  revalidatePath("/", "layout");
  return { ok: true, message: "deleted." };
}
