import type { Metadata, Viewport } from "next";
import { Alexandria, Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const ui = Manrope({
  subsets: ["latin"],
  variable: "--font-ui",
  display: "swap",
});

// Only downloaded when Arabic text (seasonal greetings, Arabic reviews) is on screen.
const ar = Alexandria({
  subsets: ["arabic"],
  variable: "--font-ar",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: { default: "SKKY — not just a fragrance. a fashion piece.", template: "%s — SKKY" },
  description:
    "SKKY is an Egyptian fragrance house. parfum concentration, worn like an accessory: midnight crème, by the stars, by the sea and noël.",
  openGraph: { siteName: "SKKY", type: "website" },
};

export const viewport: Viewport = {
  themeColor: "#fbf8f4",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={`${display.variable} ${ui.variable} ${ar.variable}`}>
      <body>{children}</body>
    </html>
  );
}
