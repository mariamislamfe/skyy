import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductById } from "@/lib/catalog";
import { ProductForm, type EditableProduct } from "@/components/admin/ProductForm";
import { deleteProduct, saveProduct } from "../actions";

export const metadata = { title: "edit product" };

export default async function EditProduct({ params, searchParams }: PageProps<"/admin/products/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const isNew = id === "new";
  const p = isNew ? null : getProductById(Number(id));
  if (!isNew && !p) notFound();

  const data: EditableProduct = p
    ? {
        id: p.id,
        title: p.title,
        handle: p.handle,
        kind: p.kind,
        world: p.world ?? "",
        tagline: p.tagline,
        description: p.description,
        badge: p.badge,
        status: p.status,
        sort: p.sort,
        notes: p.notes,
        details: p.details,
        images: p.images,
        variants: p.variants.map((v) => ({ id: v.id, title: v.title, price: v.price / 100, compareAt: v.compareAt ? v.compareAt / 100 : null, stock: v.stock })),
      }
    : {
        id: null,
        title: "",
        handle: "",
        kind: "fragrance",
        world: "",
        tagline: "",
        description: "",
        badge: "",
        status: "draft",
        sort: 0,
        notes: {},
        details: {},
        images: [],
        variants: [{ id: null, title: "30ml", price: 0, compareAt: null, stock: null }],
      };

  return (
    <>
      <header className="adm-head adm-toolbar">
        <div>
          <p className="label">
            <Link href="/admin/products">products</Link> / {isNew ? "new" : p!.title}
          </p>
          <h1 className="display adm-title">{isNew ? "new product" : p!.title}</h1>
        </div>
        {!isNew && (
          <a href={`/products/${p!.handle}`} target="_blank" rel="noopener noreferrer" className="adm-link">
            view on store ↗
          </a>
        )}
      </header>
      {sp.created && <p className="notice notice--ok">product created{data.status === "draft" ? " as a draft — set it to active when it’s ready" : ""}.</p>}
      <ProductForm product={data} save={saveProduct} remove={deleteProduct} />
    </>
  );
}
