import "server-only";
import crypto from "node:crypto";
import { db } from "./db";
import { getSetting } from "./settings";

export type QuoteLine = {
  variantId: number;
  productId: number;
  handle: string;
  title: string;
  variantTitle: string;
  image: string;
  world: string | null;
  unitPrice: number;
  qty: number;
  lineTotal: number;
  available: boolean;
  problem?: string;
};

export type Quote = { lines: QuoteLine[]; subtotal: number; shipping: number; total: number; ok: boolean };

export const MAX_QTY = 10;

/** Prices, availability and totals always come from the database — never from the browser. */
export function quote(input: { variantId: number; qty: number }[]): Quote {
  const merged = new Map<number, number>();
  for (const i of input.slice(0, 30)) {
    const id = Math.trunc(Number(i.variantId));
    const qty = Math.trunc(Number(i.qty));
    if (!Number.isFinite(id) || id <= 0 || !Number.isFinite(qty) || qty <= 0) continue;
    merged.set(id, Math.min(MAX_QTY, (merged.get(id) ?? 0) + qty));
  }
  const ids = [...merged.keys()];
  const rows = ids.length
    ? (db()
        .prepare(
          `SELECT v.id AS vid, v.title AS vtitle, v.price, v.stock, p.id AS pid, p.handle, p.title, p.images_json, p.world, p.status
           FROM variants v JOIN products p ON p.id = v.product_id WHERE v.id IN (${ids.map(() => "?").join(",")})`
        )
        .all(...ids) as {
        vid: number;
        vtitle: string;
        price: number;
        stock: number | null;
        pid: number;
        handle: string;
        title: string;
        images_json: string;
        world: string | null;
        status: string;
      }[])
    : [];

  const lines: QuoteLine[] = [];
  for (const [id, qty] of merged) {
    const r = rows.find((x) => x.vid === id);
    if (!r || r.status !== "active") continue;
    let problem: string | undefined;
    let q = qty;
    if (r.stock !== null && r.stock <= 0) problem = "sold out";
    else if (r.stock !== null && r.stock < qty) {
      q = r.stock;
      problem = `only ${r.stock} left`;
    }
    let image = "";
    try {
      image = JSON.parse(r.images_json)[0]?.src ?? "";
    } catch {}
    lines.push({
      variantId: r.vid,
      productId: r.pid,
      handle: r.handle,
      title: r.title,
      variantTitle: r.vtitle,
      image,
      world: r.world,
      unitPrice: r.price,
      qty: q,
      lineTotal: r.price * q,
      available: !problem || problem.startsWith("only"),
      problem,
    });
  }
  const sellable = lines.filter((l) => l.available && l.qty > 0);
  const subtotal = sellable.reduce((s, l) => s + l.lineTotal, 0);
  const shipping = sellable.length ? getSetting("store").shippingFee : 0;
  return { lines, subtotal, shipping, total: subtotal + shipping, ok: sellable.length > 0 && lines.every((l) => !l.problem) };
}

export const GOVERNORATES = [
  "Cairo", "Giza", "Alexandria", "Qalyubia", "Dakahlia", "Sharqia", "Gharbia", "Monufia", "Beheira", "Kafr El Sheikh",
  "Damietta", "Port Said", "Ismailia", "Suez", "Faiyum", "Beni Suef", "Minya", "Asyut", "Sohag", "Qena", "Luxor",
  "Aswan", "Red Sea", "New Valley", "Matrouh", "North Sinai", "South Sinai",
];

export type OrderInput = {
  idempotencyKey: string;
  name: string;
  phone: string;
  email: string;
  governorate: string;
  city: string;
  address: string;
  notes: string;
  items: { variantId: number; qty: number }[];
};

export type OrderResult =
  | { ok: true; number: number; token: string; total: number; duplicate: boolean }
  | { ok: false; error: string; field?: string; quote?: Quote };

const clean = (s: unknown, max: number) => String(s ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);

export function validateOrder(raw: Record<string, unknown>): { input?: OrderInput; error?: string; field?: string } {
  const input: OrderInput = {
    idempotencyKey: clean(raw.idempotencyKey, 80),
    name: clean(raw.name, 80),
    phone: clean(raw.phone, 20).replace(/[\s-]/g, ""),
    email: clean(raw.email, 120).toLowerCase(),
    governorate: clean(raw.governorate, 40),
    city: clean(raw.city, 60),
    address: clean(raw.address, 240),
    notes: clean(raw.notes, 400),
    items: Array.isArray(raw.items) ? (raw.items as { variantId: number; qty: number }[]) : [],
  };
  if (!/^[a-zA-Z0-9-]{16,80}$/.test(input.idempotencyKey)) return { error: "please refresh the page and try again." };
  if (input.name.length < 2) return { error: "please enter your full name.", field: "name" };
  if (!/^(\+?20|0)?1[0125]\d{8}$/.test(input.phone)) return { error: "please enter a valid Egyptian mobile number (01xxxxxxxxx).", field: "phone" };
  if (input.email && !/^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i.test(input.email)) return { error: "that email doesn’t look right.", field: "email" };
  if (!GOVERNORATES.includes(input.governorate)) return { error: "please choose your governorate.", field: "governorate" };
  if (input.city.length < 2) return { error: "please enter your city / area.", field: "city" };
  if (input.address.length < 8) return { error: "please enter your full address (street, building, apartment).", field: "address" };
  if (input.items.length === 0) return { error: "your bag is empty." };
  return { input };
}

/** Creates the order once per idempotency key, in one transaction with stock checks. */
export function createOrder(input: OrderInput, ip: string): OrderResult {
  const conn = db();
  const existing = conn.prepare("SELECT number, token, total FROM orders WHERE idempotency_key = ?").get(input.idempotencyKey) as
    | { number: number; token: string; total: number }
    | undefined;
  if (existing) return { ok: true, number: existing.number, token: existing.token, total: existing.total, duplicate: true };

  const tx = conn.transaction((): OrderResult => {
    const q = quote(input.items);
    if (!q.ok) return { ok: false, error: "some items changed — please review your bag.", quote: q };
    for (const l of q.lines) {
      const res = conn.prepare("UPDATE variants SET stock = stock - ? WHERE id = ? AND stock IS NOT NULL AND stock >= ?").run(l.qty, l.variantId, l.qty);
      const tracked = conn.prepare("SELECT stock FROM variants WHERE id = ?").get(l.variantId) as { stock: number | null };
      if (tracked.stock !== null && res.changes === 0) throw new Error("STOCK");
    }
    const last = conn.prepare("SELECT MAX(number) AS n FROM orders").get() as { n: number | null };
    const number = Math.max(1000, last.n ?? 1000) + 1;
    const token = crypto.randomBytes(16).toString("base64url");
    const info = conn
      .prepare(
        `INSERT INTO orders (number, token, idempotency_key, name, phone, email, governorate, city, address, notes, subtotal, shipping, total, ip)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
      )
      .run(number, token, input.idempotencyKey, input.name, input.phone, input.email, input.governorate, input.city, input.address, input.notes, q.subtotal, q.shipping, q.total, ip);
    const orderId = Number(info.lastInsertRowid);
    const ins = conn.prepare(
      "INSERT INTO order_items (order_id, product_id, variant_id, title, variant_title, unit_price, qty, line_total) VALUES (?,?,?,?,?,?,?,?)"
    );
    for (const l of q.lines) ins.run(orderId, l.productId, l.variantId, l.title, l.variantTitle, l.unitPrice, l.qty, l.lineTotal);
    return { ok: true, number, token, total: q.total, duplicate: false };
  });

  try {
    return tx();
  } catch (e) {
    if ((e as Error).message === "STOCK") return { ok: false, error: "something just sold out — please review your bag.", quote: quote(input.items) };
    if (String((e as Error).message).includes("UNIQUE") && String((e as Error).message).includes("idempotency")) {
      const again = conn.prepare("SELECT number, token, total FROM orders WHERE idempotency_key = ?").get(input.idempotencyKey) as {
        number: number;
        token: string;
        total: number;
      };
      return { ok: true, number: again.number, token: again.token, total: again.total, duplicate: true };
    }
    throw e;
  }
}

export type OrderView = {
  number: number;
  name: string;
  phone: string;
  email: string;
  governorate: string;
  city: string;
  address: string;
  notes: string;
  subtotal: number;
  shipping: number;
  total: number;
  status: string;
  createdAt: string;
  items: { productId: number | null; variantId: number | null; title: string; variantTitle: string; unitPrice: number; qty: number; lineTotal: number }[];
};

export function getOrderByToken(number: number, token: string): OrderView | null {
  const o = db().prepare("SELECT * FROM orders WHERE number = ?").get(number) as Record<string, unknown> | undefined;
  if (!o || typeof o.token !== "string" || o.token.length !== token.length || !crypto.timingSafeEqual(Buffer.from(o.token), Buffer.from(token))) return null;
  return orderView(o);
}

export function orderView(o: Record<string, unknown>): OrderView {
  const items = db().prepare("SELECT * FROM order_items WHERE order_id = ?").all(o.id) as Record<string, unknown>[];
  return {
    number: o.number as number,
    name: o.name as string,
    phone: o.phone as string,
    email: o.email as string,
    governorate: o.governorate as string,
    city: o.city as string,
    address: o.address as string,
    notes: o.notes as string,
    subtotal: o.subtotal as number,
    shipping: o.shipping as number,
    total: o.total as number,
    status: o.status as string,
    createdAt: o.created_at as string,
    items: items.map((i) => ({
      productId: i.product_id as number | null,
      variantId: i.variant_id as number | null,
      title: i.title as string,
      variantTitle: i.variant_title as string,
      unitPrice: i.unit_price as number,
      qty: i.qty as number,
      lineTotal: i.line_total as number,
    })),
  };
}
