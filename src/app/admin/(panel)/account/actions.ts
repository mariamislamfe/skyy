"use server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { destroySession, requireAdmin, revokeOtherSessions } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";
import { rateLimit } from "@/lib/rate-limit";
import type { FormState } from "@/components/admin/forms";

export async function signOut() {
  await destroySession();
  redirect("/admin/login");
}

export async function changePassword(_prev: FormState, data: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  if (!rateLimit(`pw:${admin.id}`, 5, 15 * 60_000).ok) return { error: "too many attempts — wait 15 minutes and try again." };
  const current = String(data.get("current") ?? "");
  const next = String(data.get("next") ?? "");
  const confirm = String(data.get("confirm") ?? "");
  if (next.length < 8) return { error: "the new password must be at least 8 characters.", field: "next" };
  if (next.length > 200) return { error: "that password is too long.", field: "next" };
  if (next !== confirm) return { error: "the two new passwords don’t match.", field: "confirm" };
  const row = db().prepare("SELECT password_hash FROM admins WHERE id = ?").get(admin.id) as { password_hash: string } | undefined;
  if (!row || !(await verifyPassword(current, row.password_hash))) return { error: "your current password is wrong.", field: "current" };
  if (await verifyPassword(next, row.password_hash)) return { error: "the new password is the same as the current one.", field: "next" };
  const hash = await hashPassword(next);
  db().prepare("UPDATE admins SET password_hash = ?, password_changed_at = datetime('now') WHERE id = ?").run(hash, admin.id);
  await revokeOtherSessions(admin.id);
  return { ok: true, message: "password changed. other devices were signed out." };
}

export async function signOutOthers(): Promise<FormState> {
  const admin = await requireAdmin();
  await revokeOtherSessions(admin.id);
  return { ok: true, message: "all other devices were signed out." };
}
