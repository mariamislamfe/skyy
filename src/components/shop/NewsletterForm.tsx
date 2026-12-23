"use client";
import { useState } from "react";

export function NewsletterForm() {
  const [state, setState] = useState<"idle" | "busy" | "ok" | "err">("idle");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "busy") return;
    setState("busy");
    const email = new FormData(e.currentTarget).get("email");
    const res = await fetch("/api/subscribe", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email }),
    }).catch(() => null);
    const data = await res?.json().catch(() => null);
    if (res?.ok) {
      setState("ok");
      setMsg("you’re on the list ✨");
    } else {
      setState("err");
      setMsg(data?.error || "something went wrong, try again.");
    }
  }

  return (
    <form className="news-form" onSubmit={submit}>
      <label htmlFor="news-email" className="sr-only">
        Email
      </label>
      <input id="news-email" name="email" type="email" required maxLength={120} placeholder="your email" className="input" autoComplete="email" />
      <button className="btn" disabled={state === "busy"}>
        {state === "busy" ? "…" : "sign up"}
      </button>
      {msg && (
        <p className={`notice ${state === "ok" ? "notice--ok" : "notice--err"}`} role="status">
          {msg}
        </p>
      )}
    </form>
  );
}
