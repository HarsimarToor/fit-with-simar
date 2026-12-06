"use client";

import { useState, useTransition, type FormEvent } from "react";
import { saveResultAction } from "@/app/admin/(dashboard)/actions";
import { PhotoInput, type Photo } from "./photo-input";

const field = "mt-1 block min-h-11 w-full rounded-xl border-2 border-line bg-white px-3 text-base outline-none focus:border-ink";

type Initial = {
  id: string;
  firstName: string;
  months: number;
  quote: string;
  visible: boolean;
  sortOrder: number;
  before: Photo;
  after: Photo;
};

/** Add or edit a client result. Keeps what you typed if something needs fixing. */
export function ResultForm({ initial }: { initial?: Initial }) {
  const [before, setBefore] = useState<Photo | null>(initial?.before ?? null);
  const [after, setAfter] = useState<Photo | null>(initial?.after ?? null);
  const [error, setError] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError(null);
    startSaving(async () => {
      // On success the action redirects to the list; it only returns on a mistake.
      const result = await saveResultAction(initial?.id ?? null, data);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl bg-white p-4">
      <div className="grid grid-cols-2 gap-3">
        <PhotoInput label="Before" value={before} onChange={setBefore} />
        <PhotoInput label="After" value={after} onChange={setAfter} />
      </div>
      <input type="hidden" name="beforePath" value={before?.path ?? ""} />
      <input type="hidden" name="afterPath" value={after?.path ?? ""} />

      <div className="grid grid-cols-[1fr_8rem] gap-3">
        <label className="block text-sm font-semibold">
          First name
          <input name="firstName" defaultValue={initial?.firstName} required maxLength={40} className={field} />
        </label>
        <label className="block text-sm font-semibold">
          Months
          <input
            name="months"
            type="number"
            inputMode="numeric"
            min={1}
            max={120}
            defaultValue={initial?.months}
            required
            className={field}
          />
        </label>
      </div>
      <label className="block text-sm font-semibold">
        Their words (a short quote)
        <textarea
          name="quote"
          defaultValue={initial?.quote}
          required
          rows={3}
          maxLength={400}
          className={`${field} py-2`}
        />
      </label>
      <div className="grid grid-cols-[8rem_1fr] items-end gap-3">
        <label className="block text-sm font-semibold">
          Order
          <input
            name="sortOrder"
            type="number"
            inputMode="numeric"
            min={0}
            defaultValue={initial?.sortOrder ?? 0}
            className={field}
          />
        </label>
        <label className="flex items-center gap-2 pb-3 text-sm font-semibold">
          <input type="checkbox" name="visible" defaultChecked={initial?.visible ?? true} className="size-5" />
          Show on website
        </label>
      </div>
      <label className="flex items-start gap-2 rounded-xl bg-mist p-3 text-sm font-semibold">
        <input type="checkbox" name="consent" defaultChecked={Boolean(initial)} required className="mt-0.5 size-5 shrink-0" />
        This client agreed in writing to show their photos and words on my website.
      </label>

      {error && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={saving}
        className="min-h-12 w-full rounded-full bg-ink font-semibold text-white disabled:opacity-60 sm:w-auto sm:px-8"
      >
        {saving ? "Saving…" : "Save result"}
      </button>
    </form>
  );
}
