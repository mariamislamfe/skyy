"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { saveImage } from "@/lib/uploads";
import type { FormState } from "@/components/admin/forms";

const KINDS = ["fragrance", "oil", "bundle"];
const WORLDS = ["", "creme", "stars", "sea", "noel"];
const MAX_IMAGE = 10 * 1024 * 1024;

const txt = (v: FormDataEntryValue | null, max: number) => String(v ?? "").replace(/\r\n/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").trim().slice(0, max);
const list = (v: FormDataEntryValue | null) =>
  txt(v, 600)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 12);
const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

function egp(v: FormDataEntryValue | null): number | null | "bad" {
  const s = String(v ?? "").trim();
  if (!s) return null;
  const n = Number(s);
  if (!Number.isFinite(n) || n < 0 || n > 1_000_000) return "bad";
  return Math.round(n * 100);
}

export async function saveProduct(_prev: FormState, data: FormData): Promise<FormState> {
  await requireAdmin();
  const conn = db();
  const id = Math.trunc(Number(data.get("id") || 0)) || null;
  if (id && !conn.prepare("SELECT id FROM products WHERE id = ?").get(id)) return { error: "product not found." };

  const title = txt(data.get("title"), 80);
  if (title.length < 2) return { error: "add a title.", field: "title" };
  const handle = slugify(txt(data.get("handle"), 80) || title);
  if (!/^[a-z0-9-]{2,80}$/.test(handle)) return { error: "the web address can only use a–z, 0–9 and dashes.", field: "handle" };
  const clash = conn.prepare("SELECT id FROM products WHERE handle = ? AND id IS NOT ?").get(handle, id) as { id: number } | undefined;
  if (clash) return { error: "another product already uses that web address.", field: "handle" };
  const kind = String(data.get("kind"));
  if (!KINDS.includes(kind)) return { error: "choose a type.", field: "kind" };
  const world = String(data.get("world") ?? "");
  if (!WORLDS.includes(world)) return { error: "choose a world.", field: "world" };
  const status = data.get("status") === "draft" ? "draft" : "active";
  const sort = Math.max(-999, Math.min(999, Math.trunc(Number(data.get("sort")) || 0)));

  const notes = Object.fromEntries(
    (["top", "heart", "base", "accords"] as const).map((k) => [k, list(data.get(`n_${k}`))]).filter(([, v]) => (v as string[]).length)
  );
  const details = Object.fromEntries(
    (["performance", "how_to_apply", "when_to_wear", "why"] as const).map((k) => [k, txt(data.get(`d_${k}`), 2000)]).filter(([, v]) => v)
  );

  // sizes
  const count = Math.min(20, Math.max(0, Math.trunc(Number(data.get("v_count")) || 0)));
  const variants: { id: number | null; title: string; price: number; compareAt: number | null; stock: number | null; remove: boolean }[] = [];
  for (let i = 0; i < count; i++) {
    const vt = txt(data.get(`v_title_${i}`), 40);
    const remove = data.get(`v_remove_${i}`) === "on";
    const vid = Math.trunc(Number(data.get(`v_id_${i}`) || 0)) || null;
    const priceRaw = egp(data.get(`v_price_${i}`));
    if (!vt && priceRaw === null && !vid) continue; // empty spare row
    if (remove) {
      if (vid) variants.push({ id: vid, title: vt, price: 0, compareAt: null, stock: null, remove: true });
      continue;
    }
    if (!vt) return { error: `size ${i + 1}: add a name like “30ml”.`, field: `v_title_${i}` };
    if (priceRaw === null || priceRaw === "bad") return { error: `${vt}: enter a price in EGP.`, field: `v_price_${i}` };
    const cmp = egp(data.get(`v_compare_${i}`));
    if (cmp === "bad") return { error: `${vt}: the “was” price isn’t a number.`, field: `v_compare_${i}` };
    if (cmp !== null && cmp <= priceRaw) return { error: `${vt}: the “was” price must be higher than the price (or empty).`, field: `v_compare_${i}` };
    const stockS = String(data.get(`v_stock_${i}`) ?? "").trim();
    const stock = stockS === "" ? null : Math.trunc(Number(stockS));
    if (stock !== null && !(stock >= 0 && stock <= 100000)) return { error: `${vt}: stock must be a whole number (or empty for “not tracked”).`, field: `v_stock_${i}` };
    variants.push({ id: vid, title: vt, price: priceRaw, compareAt: cmp, stock, remove: false });
  }
  if (!variants.some((v) => !v.remove)) return { error: "a product needs at least one size with a price." };

  // images: keep / re-label existing, then add uploads (checked for real type and size, converted to webp)
  const existing = (id ? JSON.parse((conn.prepare("SELECT images_json FROM products WHERE id = ?").get(id) as { images_json: string }).images_json) : []) as { src: string; alt: string }[];
  const imgCount = Math.min(40, Math.trunc(Number(data.get("img_count")) || 0));
  const images: { src: string; alt: string }[] = [];
  for (let i = 0; i < imgCount; i++) {
    const src = String(data.get(`img_src_${i}`) ?? "");
    if (!existing.some((e) => e.src === src)) continue; // only images this product already had
    if (data.get(`img_remove_${i}`) === "on") continue;
    images.push({ src, alt: txt(data.get(`img_alt_${i}`), 140) || title });
  }
  const files = data.getAll("new_images").filter((f): f is File => typeof f === "object" && (f as File).size > 0);
  if (files.length > 8) return { error: "upload up to 8 images at a time." };
  for (const f of files) {
    const saved = await saveImage(f, { maxBytes: MAX_IMAGE, maxSide: 2000, folder: "products" });
    if ("error" in saved) return { error: `${f.name}: ${saved.error}`, field: "new_images" };
    images.push({ src: saved.url, alt: title });
  }
  const coverAt = images.findIndex((im) => im.src === String(data.get("img_cover") ?? ""));
  if (coverAt > 0) images.unshift(...images.splice(coverAt, 1));

  const fields = {
    handle,
    title,
    kind,
    world: world || null,
    tagline: txt(data.get("tagline"), 160),
    description: txt(data.get("description"), 4000),
    notes_json: JSON.stringify(notes),
    details_json: JSON.stringify(details),
    images_json: JSON.stringify(images),
    badge: txt(data.get("badge"), 40),
    status,
    sort,
  };

  let productId = id;
  conn.transaction(() => {
    if (productId) {
      conn
        .prepare(
          `UPDATE products SET handle=@handle, title=@title, kind=@kind, world=@world, tagline=@tagline, description=@description, notes_json=@notes_json,
           details_json=@details_json, images_json=@images_json, badge=@badge, status=@status, sort=@sort WHERE id=@id`
        )
        .run({ ...fields, id: productId });
    } else {
      productId = Number(
        conn
          .prepare(
            `INSERT INTO products (handle, title, kind, world, tagline, description, notes_json, details_json, images_json, badge, status, sort)
             VALUES (@handle, @title, @kind, @world, @tagline, @description, @notes_json, @details_json, @images_json, @badge, @status, @sort)`
          )
          .run(fields).lastInsertRowid
      );
    }
    variants.forEach((v, i) => {
      if (v.id) {
        const own = conn.prepare("SELECT id FROM variants WHERE id = ? AND product_id = ?").get(v.id, productId);
        if (!own) return;
        if (v.remove) conn.prepare("DELETE FROM variants WHERE id = ?").run(v.id);
        else conn.prepare("UPDATE variants SET title=?, price=?, compare_at=?, stock=?, sort=? WHERE id=?").run(v.title, v.price, v.compareAt, v.stock, i, v.id);
      } else if (!v.remove) {
        conn.prepare("INSERT INTO variants (product_id, title, price, compare_at, stock, sort) VALUES (?,?,?,?,?,?)").run(productId, v.title, v.price, v.compareAt, v.stock, i);
      }
    });
  })();

  revalidatePath("/", "layout");
  if (!id) redirect(`/admin/products/${productId}?created=1`);
  return { ok: true, message: "saved — the store is updated." };
}

export async function deleteProduct(_prev: FormState, data: FormData): Promise<FormState> {
  await requireAdmin();
  const id = Math.trunc(Number(data.get("id")));
  const res = db().prepare("DELETE FROM products WHERE id = ?").run(id);
  if (!res.changes) return { error: "product not found." };
  revalidatePath("/", "layout");
  redirect("/admin/products?deleted=1");
}
