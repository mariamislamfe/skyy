import "server-only";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import sharp, { type Metadata } from "sharp";
import { DATA_DIR } from "./db";

export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
const ALLOWED = new Set(["jpeg", "png", "webp", "avif", "heif", "gif"]);

/**
 * Validates an uploaded image by decoding it (the real type, not the file name or the browser's
 * MIME claim), then stores a resized WebP (max 2000px). Returns the public /media URL.
 */
export async function saveImage(file: File, opts: { maxBytes: number; maxSide?: number; folder?: string }): Promise<{ url: string } | { error: string }> {
  if (!file || typeof file.arrayBuffer !== "function") return { error: "no file" };
  if (file.size > opts.maxBytes) return { error: `image is too large (max ${Math.round(opts.maxBytes / 1024 / 1024)}MB)` };
  const buf = Buffer.from(await file.arrayBuffer());
  let meta: Metadata;
  try {
    meta = await sharp(buf, { limitInputPixels: 50_000_000 }).metadata();
  } catch {
    return { error: "that file isn’t a valid image" };
  }
  if (!meta.format || !ALLOWED.has(meta.format)) return { error: "only JPG, PNG, WebP, AVIF or HEIC images are allowed" };
  const side = opts.maxSide ?? 2000;
  const out = await sharp(buf, { limitInputPixels: 50_000_000 })
    .rotate()
    .resize({ width: side, height: side, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();
  const folder = opts.folder ?? "products";
  const name = `${Date.now().toString(36)}-${crypto.randomBytes(6).toString("hex")}.webp`;
  await fs.mkdir(path.join(UPLOAD_DIR, folder), { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, folder, name), out);
  return { url: `/media/${folder}/${name}` };
}
