import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";

export const SESSION_COOKIE = "skky_admin";
const SESSION_DAYS = 7;

export type Admin = { id: number; email: string };

const sha = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

export async function createSession(adminId: number) {
  const token = crypto.randomBytes(32).toString("base64url");
  const now = Date.now();
  const expires = now + SESSION_DAYS * 86400_000;
  db().prepare("INSERT INTO sessions (id, admin_id, expires_at, created_at) VALUES (?,?,?,?)").run(sha(token), adminId, expires, now);
  db().prepare("DELETE FROM sessions WHERE expires_at < ?").run(now);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expires),
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) db().prepare("DELETE FROM sessions WHERE id = ?").run(sha(token));
  jar.delete(SESSION_COOKIE);
}

/** Server-side check used by every admin page, action and API route. */
export async function getAdmin(): Promise<Admin | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const row = db()
    .prepare(
      `SELECT a.id, a.email FROM sessions s JOIN admins a ON a.id = s.admin_id WHERE s.id = ? AND s.expires_at > ?`
    )
    .get(sha(token), Date.now()) as Admin | undefined;
  return row ?? null;
}

export async function requireAdmin(): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

/** For route handlers: returns the admin or null (caller answers 401). */
export async function adminOrNull(): Promise<Admin | null> {
  return getAdmin();
}

export function activeSessionCount(adminId: number): number {
  return (db().prepare("SELECT COUNT(*) n FROM sessions WHERE admin_id = ? AND expires_at > ?").get(adminId, Date.now()) as { n: number }).n;
}

/** Invalidate every other session of this admin (after a password change). */
export async function revokeOtherSessions(adminId: number) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  db().prepare("DELETE FROM sessions WHERE admin_id = ? AND id != ?").run(adminId, token ? sha(token) : "");
}
