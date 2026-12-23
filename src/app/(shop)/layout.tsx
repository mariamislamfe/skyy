import { Suspense } from "react";
import { CartProvider } from "@/components/shop/CartProvider";
import { CartDrawer } from "@/components/shop/CartDrawer";
import { Footer } from "@/components/shop/Footer";
import { Header } from "@/components/shop/Header";
import { Pixels } from "@/components/shop/Pixels";
import { SeasonProvider } from "@/components/shop/SeasonProvider";
import { seasonVars } from "@/lib/seasons/vars";
import { AnnouncementBar } from "@/components/shop/AnnouncementBar";
import { getSetting, resolvedSeason } from "@/lib/settings";
import "./shop.css";

// Re-render at most every 5 minutes; dashboard saves also revalidate immediately.
export const revalidate = 300;

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  const season = resolvedSeason();
  const store = getSetting("store");
  const pixels = getSetting("pixels");

  return (
    <div id="season-root" data-season={season.id} data-shape={season.shape} style={seasonVars(season) as React.CSSProperties}>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SeasonProvider initial={season}>
        <CartProvider>
          <AnnouncementBar />
          <Header />
          <main id="main">{children}</main>
          <Footer instagram={store.instagram} />
          <CartDrawer freeShipping={store.shippingFee === 0} deliveryText={store.deliveryText} />
          <Suspense fallback={null}>
            <Pixels meta={pixels.meta} tiktok={pixels.tiktok} />
          </Suspense>
        </CartProvider>
      </SeasonProvider>
    </div>
  );
}
