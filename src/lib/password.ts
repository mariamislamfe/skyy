import crypto from "node:crypto";

const KEYLEN = 64;
const COST = { N: 16384, r: 8, p: 1 };

/** scrypt hash, stored as `scrypt$<salt>$<hash>` (both base64). */
export function hashPasswordSync(password: string): string {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, KEYLEN, COST);
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export function hashPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16);
    crypto.scrypt(password, salt, KEYLEN, COST, (err, hash) => {
      if (err) reject(err);
      else resolve(`scrypt$${salt.toString("base64")}$${hash.toString("base64")}`);
    });
  });
}

export function verifyPassword(password: string, stored: string): Promise<boolean> {
  return new Promise((resolve) => {
    const [algo, saltB64, hashB64] = stored.split("$");
    if (algo !== "scrypt" || !saltB64 || !hashB64) return resolve(false);
    const expected = Buffer.from(hashB64, "base64");
    crypto.scrypt(password, Buffer.from(saltB64, "base64"), expected.length, COST, (err, hash) => {
      if (err) return resolve(false);
      resolve(hash.length === expected.length && crypto.timingSafeEqual(hash, expected));
    });
  });
}
