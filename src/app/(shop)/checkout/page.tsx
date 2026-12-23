import type { Metadata } from "next";
import { GOVERNORATES } from "@/lib/orders";
import { getSetting } from "@/lib/settings";
import { Checkout } from "@/components/checkout/Checkout";
import "./checkout.css";

export const metadata: Metadata = { title: "checkout", robots: { index: false } };
export const revalidate = 300;

export default function CheckoutPage() {
  const store = getSetting("store");
  return <Checkout governorates={GOVERNORATES} deliveryText={store.deliveryText} />;
}
