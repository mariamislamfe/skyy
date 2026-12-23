"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { trackAddToCart } from "@/lib/track";

export type CartLine = {
  variantId: number;
  productId: number;
  handle: string;
  title: string;
  variantTitle: string;
  price: number; // display only — the server re-prices at checkout
  image: string;
  world: string | null;
  qty: number;
};

type Ctx = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  ready: boolean;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (line: Omit<CartLine, "qty">, qty?: number, opts?: { silent?: boolean }) => void;
  setQty: (variantId: number, qty: number) => void;
  remove: (variantId: number) => void;
  clear: () => void;
  replace: (lines: CartLine[]) => void;
};

const CartContext = createContext<Ctx | null>(null);
const KEY = "skky_cart_v1";
export const MAX_QTY = 10;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from storage once
      if (raw) setLines(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(lines));
  }, [lines, ready]);

  // keep tabs in sync
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY && e.newValue) setLines(JSON.parse(e.newValue));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const add = useCallback<Ctx["add"]>((line, qty = 1, opts) => {
    setLines((prev) => {
      const found = prev.find((l) => l.variantId === line.variantId);
      if (found) return prev.map((l) => (l.variantId === line.variantId ? { ...l, ...line, qty: Math.min(MAX_QTY, l.qty + qty) } : l));
      return [...prev, { ...line, qty: Math.min(MAX_QTY, qty) }];
    });
    trackAddToCart({ id: String(line.variantId), name: `${line.title} ${line.variantTitle}`, price: line.price, qty });
    if (!opts?.silent) setOpen(true);
  }, []);

  const setQty = useCallback((variantId: number, qty: number) => {
    setLines((prev) =>
      qty <= 0 ? prev.filter((l) => l.variantId !== variantId) : prev.map((l) => (l.variantId === variantId ? { ...l, qty: Math.min(MAX_QTY, qty) } : l))
    );
  }, []);

  const remove = useCallback((variantId: number) => setLines((prev) => prev.filter((l) => l.variantId !== variantId)), []);
  const clear = useCallback(() => setLines([]), []);
  const replace = useCallback((next: CartLine[]) => setLines(next), []);

  const value = useMemo<Ctx>(
    () => ({
      lines,
      ready,
      open,
      setOpen,
      add,
      setQty,
      remove,
      clear,
      replace,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: lines.reduce((n, l) => n + l.qty * l.price, 0),
    }),
    [lines, ready, open, add, setQty, remove, clear, replace]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
