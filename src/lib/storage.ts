/**
 * Supabase Storage, called with plain fetch (no extra package).
 * Holds the client result photos in one public bucket called "results".
 *
 * Uploads and deletes use the SECRET key, so they only ever run on the
 * server (the upload route and admin actions, both behind requireAdmin).
 * Reading is public: anyone can view a photo by its URL, which is what
 * the home page needs.
 */

export const RESULTS_BUCKET = "results";

function config() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error("Set SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local to upload photos.");
  }
  return { url, key };
}

/** The public address of a photo, for <Image src>. */
export function publicPhotoUrl(path: string) {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "") ?? "";
  return `${url}/storage/v1/object/public/${RESULTS_BUCKET}/${path}`;
}

export async function uploadPhoto(path: string, body: Blob, contentType: string) {
  const { url, key } = config();
  const response = await fetch(`${url}/storage/v1/object/${RESULTS_BUCKET}/${path}`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": contentType,
      // Photos never change once uploaded (a new photo gets a new name),
      // so browsers and the CDN may keep them for a year.
      "Cache-Control": "max-age=31536000",
      "x-upsert": "false",
    },
    body,
  });
  if (!response.ok) {
    throw new Error(`Photo upload failed (${response.status}): ${await response.text()}`);
  }
}

/** Deletes photos. Never throws: a leftover file is better than a failed save. */
export async function deletePhotos(paths: string[]) {
  const toDelete = paths.filter(Boolean);
  if (toDelete.length === 0) return;
  try {
    const { url, key } = config();
    const response = await fetch(`${url}/storage/v1/object/${RESULTS_BUCKET}`, {
      method: "DELETE",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ prefixes: toDelete }),
    });
    if (!response.ok) console.error("Photo delete failed", response.status, await response.text());
  } catch (error) {
    console.error("Photo delete failed", error);
  }
}
