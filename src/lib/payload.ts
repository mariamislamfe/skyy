import "server-only";
import type { Product, Variant } from "./catalog";
import type { AddPayload } from "@/components/shop/AddButton";

export function toPayload(p: Product, v: Variant): AddPayload {
  return {
    variantId: v.id,
    productId: p.id,
    handle: p.handle,
    title: p.title,
    variantTitle: v.title,
    price: v.price,
    image: p.images[0]?.src ?? "",
    world: p.world,
    available: v.available,
  };
}

export function firstAvailable(p: Product): Variant | null {
  return p.variants.find((v) => v.available) ?? null;
}
