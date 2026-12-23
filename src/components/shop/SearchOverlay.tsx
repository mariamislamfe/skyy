"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { formatPrice } from "@/lib/money";
import { CloseIcon, SearchIcon } from "./icons";

type Hit = { handle: string; title: string; tagline: string; image: string; from: number };

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[] | null>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) setTimeout(() => input.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setHits(null);
      return;
    }
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((d) => setHits(d.results))
        .catch(() => {});
    }, 160);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  return (
    <>
      <div className="scrim" data-open={open} onClick={onClose} />
      <div className="search" data-open={open} role="dialog" aria-modal="true" aria-label="Search" aria-hidden={!open}>
        <div className="search__bar">
          <SearchIcon className="search__icon" />
          <input
            ref={input}
            className="search__input"
            placeholder="search scents, oils, bundles…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            maxLength={60}
            aria-label="Search the store"
          />
          <button className="icon-btn" onClick={onClose} aria-label="Close search">
            <CloseIcon />
          </button>
        </div>
        <div className="search__results" aria-live="polite">
          {hits && hits.length === 0 && (
            <p className="search__empty">
              nothing called “{q.trim()}” yet. try <button onClick={() => setQ("vanilla")}>vanilla</button>,{" "}
              <button onClick={() => setQ("oil")}>oil</button> or <button onClick={() => setQ("bundle")}>bundle</button>.
            </p>
          )}
          {hits?.map((h) => (
            <Link key={h.handle} href={`/products/${h.handle}`} className="search__hit" onClick={onClose}>
              <Image src={h.image} alt="" width={64} height={64} sizes="64px" />
              <span>
                <strong>{h.title}</strong>
                <small>{h.tagline}</small>
              </span>
              <span className="price">from {formatPrice(h.from)}</span>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
