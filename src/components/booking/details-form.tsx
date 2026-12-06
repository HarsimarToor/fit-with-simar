"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

export type DetailsValues = { name: string; email: string; phone: string; topic: string };

type Props = {
  submitLabel: string;
  submitting: boolean;
  errors: Record<string, string>;
  onSubmit: (values: DetailsValues & { website: string }) => void;
};

const inputClass =
  "mt-1 block min-h-12 w-full rounded-xl border-2 border-line bg-white px-4 text-base outline-none transition focus:border-ink";

/** Name, email, mobile and an optional note. Errors come back from the server. */
export function DetailsForm({ submitLabel, submitting, errors, onSubmit }: Props) {
  const [values, setValues] = useState<DetailsValues>({
    name: "",
    email: "",
    phone: "",
    topic: "",
  });
  const [website, setWebsite] = useState("");

  const update = (field: keyof DetailsValues) => (value: string) =>
    setValues((current) => ({ ...current, [field]: value }));

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onSubmit({ ...values, website });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Field label="Full name" error={errors.name}>
        <input
          className={cn(inputClass, errors.name && "border-red-500")}
          autoComplete="name"
          value={values.name}
          onChange={(e) => update("name")(e.target.value)}
          required
        />
      </Field>
      <Field label="Email" hint="Your confirmation and call link go here" error={errors.email}>
        <input
          className={cn(inputClass, errors.email && "border-red-500")}
          type="email"
          inputMode="email"
          autoComplete="email"
          value={values.email}
          onChange={(e) => update("email")(e.target.value)}
          required
        />
      </Field>
      <Field label="Mobile number" error={errors.phone}>
        <input
          className={cn(inputClass, errors.phone && "border-red-500")}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="0917 123 4567"
          value={values.phone}
          onChange={(e) => update("phone")(e.target.value)}
          required
        />
      </Field>
      <Field label="What do you want help with? (optional)" error={errors.topic}>
        <textarea
          className={cn(inputClass, "min-h-24 py-3", errors.topic && "border-red-500")}
          value={values.topic}
          onChange={(e) => update("topic")(e.target.value)}
          maxLength={500}
          placeholder="e.g. I'm 60 kg and want to build muscle, but I can't gain weight"
        />
      </Field>

      {/* Honeypot: hidden from people, but bots fill it in. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
      />

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-ink px-6 text-lg font-semibold text-white transition hover:bg-ink/85 disabled:opacity-60"
      >
        {submitting ? "One moment…" : submitLabel}
        {!submitting && <ArrowRight size={18} />}
      </button>
    </form>
  );
}

function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold">{label}</span>
      {children}
      {error ? (
        <span className="mt-1 block text-sm font-medium text-red-600">{error}</span>
      ) : (
        hint && <span className="mt-1 block text-sm text-muted">{hint}</span>
      )}
    </label>
  );
}
