"use client";
import { useState } from "react";
import { formatPrice } from "@/lib/money";
import { useCart } from "./CartProvider";

export type AddPayload = {
  variantId: number;
  productId: number;
  handle: string;
  title: string;
  variantTitle: string;
  price: number;
  image: string;
  world: string | null;
  available: boolean;
};

/** Quick add for one specific variant (the size is always printed on the button). */
export function AddButton({ item, className = "btn", label }: { item: AddPayload; className?: string; label?: string }) {
  const { add } = useCart();
  const [done, setDone] = useState(false);
  if (!item.available)
    return (
      <button className={className} disabled aria-disabled="true">
        {item.variantTitle} · sold out
      </button>
    );
  return (
    <button
      className={className}
      onClick={() => {
        const { available: _a, ...line } = item;
        void _a;
        add(line);
        setDone(true);
        setTimeout(() => setDone(false), 1600);
      }}
    >
      {done ? "added ✓" : (label ?? `add ${item.variantTitle}`)} <span className="price">· {formatPrice(item.price)}</span>
    </button>
  );
}
