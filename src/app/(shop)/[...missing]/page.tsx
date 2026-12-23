import { notFound } from "next/navigation";

/** Unknown URLs render the styled 404 inside the shop layout (header, footer, season). */
export default function Missing() {
  notFound();
}
