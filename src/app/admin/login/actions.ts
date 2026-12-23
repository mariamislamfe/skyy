"use server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import type { FormState } from "@/components/admin/forms";

// same format as real hashes (scrypt$salt$hash), so unknown emails cost the same scrypt work
const DUMMY_HASH = `scrypt$${"A".repeat(22)}==$${"A".repeat(86)}==`;

export async function login(_prev: FormState, data: FormData): Promise<FormState> {
  const email = String(data.get("email") ?? "").trim().toLowerCase().slice(0, 120);
  const password = String(data.get("password") ?? "").slice(0, 200);
  const ip = await clientIp();
  // per connection and per account, so neither a single IP nor a spread-out attack gets many tries
  if (!rateLimit(`login-ip:${ip}`, 10, 15 * 60_000).ok || !rateLimit(`login-acct:${email}`, 6, 15 * 60_000).ok)
    return { error: "too many attempts — wait 15 minutes and try again." };
  const admin = db().prepare("SELECT id, password_hash FROM admins WHERE email = ?").get(email) as { id: number; password_hash: string } | undefined;
  // verify against a dummy hash when the email is unknown, so timing doesn't reveal which emails exist
  const ok = await verifyPassword(password, admin?.password_hash ?? DUMMY_HASH);
  if (!admin || !ok) return { error: "wrong email or password." };
  await createSession(admin.id);
  redirect("/admin");
}
