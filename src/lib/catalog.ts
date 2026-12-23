import "server-only";
import { db } from "./db";

export type Variant = {
  id: number;
  productId: number;
  title: string;
  price: number; // piasters
  compareAt: number | null;
  stock: number | null; // null = not tracked
  available: boolean;
};

export type ProductImage = { src: string; alt: string };
export type Notes = { top?: string[]; heart?: string[]; base?: string[]; accords?: string[] };
export type Details = { performance?: string; how_to_apply?: string; when_to_wear?: string; why?: string };

export type Product = {
  id: number;
  handle: string;
  title: string;
  kind: "fragrance" | "oil" | "bundle";
  world: string | null;
  tagline: string;
  description: string;
  notes: Notes;
  details: Details;
  images: ProductImage[];
  badge: string;
  status: "active" | "draft";
  sort: number;
  variants: Variant[];
  rating: { average: number; count: number };
};

export type Review = {
  id: number;
  productId: number;
  author: string;
  rating: number;
  body: string;
  verified: boolean;
  createdAt: string;
};

type ProductRow = {
  id: number;
  handle: string;
  title: string;
  kind: Product["kind"];
  world: string | null;
  tagline: string;
  description: string;
  notes_json: string;
  details_json: string;
  images_json: string;
  badge: string;
  status: Product["status"];
  sort: number;
};
type VariantRow = { id: number; product_id: number; title: string; price: number; compare_at: number | null; stock: number | null };

function parse<T>(s: string, fallback: T): T {
  try {
    return JSON.parse(s) as T;
  } catch {
    return fallback;
  }
}

function hydrate(rows: ProductRow[]): Product[] {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const marks = ids.map(() => "?").join(",");
  const variants = db()
    .prepare(`SELECT * FROM variants WHERE product_id IN (${marks}) ORDER BY sort, id`)
    .all(...ids) as VariantRow[];
  const ratings = db()
    .prepare(
      `SELECT product_id, AVG(rating) AS avg, COUNT(*) AS n FROM reviews WHERE status='approved' AND product_id IN (${marks}) GROUP BY product_id`
    )
    .all(...ids) as { product_id: number; avg: number; n: number }[];
  return rows.map((r) => {
    const rating = ratings.find((x) => x.product_id === r.id);
    return {
      id: r.id,
      handle: r.handle,
      title: r.title,
      kind: r.kind,
      world: r.world,
      tagline: r.tagline,
      description: r.description,
      notes: parse<Notes>(r.notes_json, {}),
      details: parse<Details>(r.details_json, {}),
      images: parse<ProductImage[]>(r.images_json, []),
      badge: r.badge,
      status: r.status,
      sort: r.sort,
      variants: variants
        .filter((v) => v.product_id === r.id)
        .map((v) => ({
          id: v.id,
          productId: v.product_id,
          title: v.title,
          price: v.price,
          compareAt: v.compare_at,
          stock: v.stock,
          available: v.stock === null || v.stock > 0,
        })),
      rating: { average: rating ? Math.round(rating.avg * 10) / 10 : 0, count: rating?.n ?? 0 },
    };
  });
}

export function listProducts(opts: { kind?: Product["kind"]; includeDrafts?: boolean } = {}): Product[] {
  const where: string[] = [];
  const args: unknown[] = [];
  if (!opts.includeDrafts) where.push("status = 'active'");
  if (opts.kind) {
    where.push("kind = ?");
    args.push(opts.kind);
  }
  const sql = `SELECT * FROM products ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY sort, id`;
  return hydrate(db().prepare(sql).all(...args) as ProductRow[]);
}

export function getProduct(handle: string, includeDrafts = false): Product | null {
  const row = db()
    .prepare(`SELECT * FROM products WHERE handle = ? ${includeDrafts ? "" : "AND status = 'active'"}`)
    .get(handle) as ProductRow | undefined;
  return row ? hydrate([row])[0] : null;
}

export function getProductById(id: number): Product | null {
  const row = db().prepare(`SELECT * FROM products WHERE id = ?`).get(id) as ProductRow | undefined;
  return row ? hydrate([row])[0] : null;
}

export function getReviews(productId?: number, limit = 100): Review[] {
  const rows = db()
    .prepare(
      `SELECT r.* FROM reviews r JOIN products p ON p.id = r.product_id
       WHERE r.status = 'approved' AND p.status = 'active' ${productId ? "AND r.product_id = ?" : ""}
       ORDER BY r.created_at DESC LIMIT ?`
    )
    .all(...(productId ? [productId, limit] : [limit])) as {
    id: number;
    product_id: number;
    author: string;
    rating: number;
    body: string;
    verified: number;
    created_at: string;
  }[];
  return rows.map((r) => ({
    id: r.id,
    productId: r.product_id,
    author: r.author,
    rating: r.rating,
    body: r.body,
    verified: !!r.verified,
    createdAt: r.created_at,
  }));
}

export type CollectionDef = { handle: string; title: string; intro: string; kind?: Product["kind"]; filter?: (p: Product) => boolean };

export const COLLECTIONS: CollectionDef[] = [
  { handle: "all", title: "everything", intro: "every SKKY piece, in one place." },
  { handle: "fragrance", title: "fragrance", intro: "parfum concentration. four moods, four worlds.", kind: "fragrance" },
  { handle: "perfume-oil", title: "perfume oil", intro: "the same signatures, as a 6ml oil.", kind: "oil" },
  { handle: "bundles", title: "bundles", intro: "can’t pick just one? now you don’t have to.", kind: "bundle" },
  {
    handle: "christmas-limited-edition",
    title: "christmas limited edition",
    intro: "the cap put on a santa hat.",
    filter: (p) => p.badge.toLowerCase().includes("christmas"),
  },
];

export function getCollection(handle: string): { def: CollectionDef; products: Product[] } | null {
  const def = COLLECTIONS.find((c) => c.handle === handle);
  if (!def) return null;
  let products = listProducts({ kind: def.kind });
  if (def.filter) products = products.filter(def.filter);
  return { def, products };
}

export function priceRange(p: Product): { min: number; max: number } {
  const prices = p.variants.map((v) => v.price);
  return { min: Math.min(...prices), max: Math.max(...prices) };
}
