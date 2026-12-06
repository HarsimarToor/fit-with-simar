"use client";

import { useRef, useState } from "react";

export type Photo = { path: string; url: string };

const MAX_SIDE = 1600; // px: sharp on any phone, small to store and load

/** Draws the photo smaller on a canvas, then saves it as WebP (or JPEG where WebP isn't supported). */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const toBlob = (type: string) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.82));
  const webp = await toBlob("image/webp");
  if (webp && webp.type === "image/webp") return webp;
  const jpeg = await toBlob("image/jpeg");
  if (!jpeg) throw new Error("Couldn't read that photo.");
  return jpeg;
}

/**
 * One photo picker: choose a photo → it's shrunk in the browser → uploaded
 * to /api/admin/uploads → the form gets back its storage path.
 * Shrinking first keeps uploads fast on mobile data and under Vercel's size limit.
 */
export function PhotoInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: Photo | null;
  onChange: (photo: Photo) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const blob = await shrink(file);
      const body = new FormData();
      body.append("file", blob, "photo");
      const response = await fetch("/api/admin/uploads", { method: "POST", body });
      const data = (await response.json().catch(() => ({}))) as { path?: string; error?: string };
      if (!response.ok || !data.path) throw new Error(data.error ?? "Upload failed. Try again.");
      onChange({ path: data.path, url: URL.createObjectURL(blob) });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed. Try again.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <p className="mb-1 text-sm font-semibold">{label}</p>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-line bg-mist text-sm font-semibold text-muted hover:border-ink disabled:opacity-60"
      >
        {value ? (
          // A plain <img>: the preview can be a local file, which next/image can't load.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value.url} alt={label} className="absolute inset-0 size-full object-cover" />
        ) : (
          <span>{busy ? "Uploading…" : "Tap to add photo"}</span>
        )}
        {value && (
          <span className="absolute inset-x-2 bottom-2 rounded-full bg-white/90 py-1 text-xs text-ink">
            {busy ? "Uploading…" : "Tap to change"}
          </span>
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(event) => pick(event.target.files?.[0])}
      />
      {error && <p className="mt-1 text-sm font-medium text-red-600">{error}</p>}
    </div>
  );
}
