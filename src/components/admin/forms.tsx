"use client";
import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";

export type FormState = { ok?: boolean; error?: string; message?: string; field?: string; at?: number };
export type FormAction = (prev: FormState, data: FormData) => Promise<FormState>;

export function Submit({ children, className = "btn btn--sm", pendingText = "saving…", ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { pendingText?: string }) {
  const { pending } = useFormStatus();
  return (
    <button className={className} disabled={pending || rest.disabled} aria-busy={pending} {...rest}>
      {pending ? pendingText : children}
    </button>
  );
}

export function Notice({ state }: { state: FormState }) {
  if (!state.error && !state.message) return null;
  return (
    <p className={`notice ${state.error ? "notice--err" : "notice--ok"}`} role={state.error ? "alert" : "status"}>
      {state.error || state.message}
    </p>
  );
}

/** A form bound to a server action, with a status message and an optional reset after success. */
export function ActionForm({
  action,
  children,
  className,
  resetOnSuccess = false,
  confirm,
  ...rest
}: {
  action: FormAction;
  children: React.ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
  confirm?: string;
} & Omit<React.FormHTMLAttributes<HTMLFormElement>, "action" | "children">) {
  const [state, formAction] = useActionState(action, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);
  return (
    <form
      ref={ref}
      action={formAction}
      className={className}
      onSubmit={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
      {...rest}
    >
      {children}
      <Notice state={state} />
    </form>
  );
}
