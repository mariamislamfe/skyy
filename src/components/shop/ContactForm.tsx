"use client";
import { useState } from "react";

const MAX = 6 * 1024 * 1024;

export function ContactForm() {
  const [state, setState] = useState<"idle" | "busy" | "ok" | "err">("idle");
  const [msg, setMsg] = useState("");
  const [field, setField] = useState<string | undefined>();
  const [fileName, setFileName] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "busy") return;
    const form = e.currentTarget;
    const fd = new FormData(form);
    const file = fd.get("image");
    if (file instanceof File && file.size > MAX) {
      setState("err");
      setField("image");
      setMsg("that image is larger than 6 MB.");
      return;
    }
    setState("busy");
    setField(undefined);
    const res = await fetch("/api/contact", { method: "POST", body: fd }).catch(() => null);
    const data = await res?.json().catch(() => null);
    if (res?.ok) {
      setState("ok");
      setMsg("got it — we’ll get back to you soon.");
      form.reset();
      setFileName("");
    } else {
      setState("err");
      setField(data?.field);
      setMsg(data?.error || "something went wrong, try again.");
    }
  }

  const inv = (f: string) => (field === f ? { "aria-invalid": true as const, "aria-describedby": "ct-msg" } : {});

  return (
    <form className="contact-form" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor="ct-name">name *</label>
        <input id="ct-name" name="name" className="input" required maxLength={80} autoComplete="name" {...inv("name")} />
      </div>
      <div className="field">
        <label htmlFor="ct-email">email *</label>
        <input id="ct-email" name="email" type="email" className="input" required maxLength={120} autoComplete="email" {...inv("email")} />
      </div>
      <div className="field">
        <label htmlFor="ct-order">order number</label>
        <input id="ct-order" name="order" className="input ltr" dir="ltr" inputMode="numeric" maxLength={20} placeholder="e.g. 1024" />
      </div>
      <div className="field">
        <label htmlFor="ct-message">message *</label>
        <textarea id="ct-message" name="message" className="textarea" rows={5} required maxLength={2000} {...inv("message")} />
      </div>
      <div className="field">
        <span className="field__label">photo of the issue</span>
        <label className="drop" data-has={!!fileName}>
          <input
            type="file"
            name="image"
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
            className="sr-only"
            onChange={(e) => setFileName(e.currentTarget.files?.[0]?.name ?? "")}
            {...inv("image")}
          />
          <span>{fileName || "tap to upload a photo (max 6 MB)"}</span>
        </label>
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
      <button className="btn" disabled={state === "busy"}>
        {state === "busy" ? "sending…" : "submit"}
      </button>
      {msg && (
        <p id="ct-msg" className={`notice ${state === "ok" ? "notice--ok" : "notice--err"}`} role="status">
          {msg}
        </p>
      )}
    </form>
  );
}
