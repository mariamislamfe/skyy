"use client";
import { useState } from "react";

export function ReviewForm({ productId }: { productId: number }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [state, setState] = useState<"idle" | "busy" | "ok" | "err">("idle");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "busy") return;
    if (!rating) {
      setState("err");
      setMsg("please choose a rating.");
      return;
    }
    setState("busy");
    const f = new FormData(e.currentTarget);
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ productId, rating, author: f.get("author"), body: f.get("body"), website: f.get("website") }),
    }).catch(() => null);
    const data = await res?.json().catch(() => null);
    if (res?.ok) {
      setState("ok");
      setMsg("thank you! your review will appear once it’s approved.");
      e.currentTarget?.reset();
      setRating(0);
    } else {
      setState("err");
      setMsg(data?.error || "something went wrong, try again.");
    }
  }

  if (!open)
    return (
      <button className="btn btn--ghost" onClick={() => setOpen(true)}>
        write a review
      </button>
    );

  return (
    <form className="review-form" onSubmit={submit}>
      <fieldset className="review-form__stars">
        <legend className="label">your rating</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="star-pick" data-on={n <= rating}>
            <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="sr-only" />
            <span aria-hidden="true">★</span>
            <span className="sr-only">
              {n} star{n > 1 ? "s" : ""}
            </span>
          </label>
        ))}
      </fieldset>
      <div className="field">
        <label htmlFor="rv-author">name</label>
        <input id="rv-author" name="author" className="input" maxLength={60} autoComplete="given-name" placeholder="optional" />
      </div>
      <div className="field">
        <label htmlFor="rv-body">review</label>
        <textarea id="rv-body" name="body" className="textarea" required minLength={3} maxLength={1500} rows={4} />
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
      <button className="btn" disabled={state === "busy"}>
        {state === "busy" ? "sending…" : "submit review"}
      </button>
      {msg && (
        <p className={`notice ${state === "ok" ? "notice--ok" : "notice--err"}`} role="status">
          {msg}
        </p>
      )}
    </form>
  );
}
