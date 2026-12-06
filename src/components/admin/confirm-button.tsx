"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";

type Props = {
  children: ReactNode;
  /** Asked before submitting; leave out for harmless actions. */
  question?: string;
  variant?: "primary" | "danger" | "plain";
  className?: string;
  /** Runs a different server action than the form's own (e.g. Delete inside an edit form). */
  formAction?: (formData: FormData) => void | Promise<void>;
};

/**
 * A submit button for admin forms: asks "are you sure?" for risky actions and
 * shows "Working…" while the server action runs.
 */
export function ConfirmButton({ children, question, variant = "primary", className, formAction }: Props) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      formAction={formAction}
      // Skip the browser's "required" checks when deleting.
      formNoValidate={formAction ? true : undefined}
      disabled={pending}
      onClick={(event) => {
        if (question && !window.confirm(question)) event.preventDefault();
      }}
      className={cn(
        "inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-semibold transition disabled:opacity-60",
        variant === "primary" && "bg-ink text-white hover:bg-ink/85",
        variant === "danger" && "border-2 border-red-200 text-red-700 hover:bg-red-50",
        variant === "plain" && "border-2 border-line hover:border-ink",
        className,
      )}
    >
      {pending ? "Working…" : children}
    </button>
  );
}
