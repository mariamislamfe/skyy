"use client";
import Image from "next/image";
import { useState } from "react";

type Img = { src: string; alt: string };

/** First image is the LCP element (eager); the rest load only when picked or scrolled to. */
export function Gallery({ images, title }: { images: Img[]; title: string }) {
  const [active, setActive] = useState(0);
  if (images.length === 0) return <div className="gallery gallery--empty" aria-hidden="true" />;
  const img = images[active] ?? images[0];
  return (
    <div className="gallery">
      <div className="gallery__stage">
        <Image
          key={img.src}
          src={img.src}
          alt={img.alt || title}
          width={1000}
          height={1000}
          sizes="(max-width: 900px) 100vw, 52vw"
          className="gallery__main"
          loading={active === 0 ? "eager" : "lazy"}
          fetchPriority={active === 0 ? "high" : "auto"}
          quality={85}
        />
      </div>
      {images.length > 1 && (
        <div className="gallery__thumbs" role="tablist" aria-label={`${title} photos`}>
          {images.map((im, i) => (
            <button
              key={im.src}
              role="tab"
              aria-selected={i === active}
              aria-label={`photo ${i + 1} of ${images.length}`}
              className="gallery__thumb"
              onClick={() => setActive(i)}
            >
              <Image src={im.src} alt="" width={140} height={140} sizes="70px" loading="lazy" quality={60} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
