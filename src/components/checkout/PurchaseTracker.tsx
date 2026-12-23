"use client";
import { useEffect } from "react";
import { trackPurchaseOnce, type TrackItem } from "@/lib/track";

/** Meta Purchase + TikTok CompletePayment, once per order number (a reload doesn't fire it again). */
export function PurchaseTracker({ number, items, total }: { number: string; items: TrackItem[]; total: number }) {
  useEffect(() => {
    trackPurchaseOnce(number, items, total);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per order
  }, [number]);
  return null;
}
