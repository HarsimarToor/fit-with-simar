import { getAdminUser } from "@/lib/require-admin";
import { uploadPhoto } from "@/lib/storage";

/**
 * POST /api/admin/uploads  (admin only)
 * Body: multipart form with one "file" (a photo).
 * Answers 201 { path } · 400 { error } · 401 when not signed in.
 *
 * The browser shrinks photos to about 1600 px before sending them
 * (see components/admin/photo-input.tsx), so they arrive well under the limit.
 */

const MAX_BYTES = 4 * 1024 * 1024; // Vercel refuses request bodies over 4.5 MB
const TYPES: Record<string, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
};

export async function POST(request: Request) {
  if (!(await getAdminUser())) {
    return Response.json({ error: "Sign in first." }, { status: 401 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "No photo was sent." }, { status: 400 });
  }
  const extension = TYPES[file.type];
  if (!extension) {
    return Response.json({ error: "Use a JPG, PNG or WebP photo." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return Response.json({ error: "That photo is too large (max 4 MB)." }, { status: 400 });
  }

  // A random name: nobody can guess other files, and a new photo never
  // overwrites an old one that a cached page may still show.
  const path = `${crypto.randomUUID()}.${extension}`;
  try {
    await uploadPhoto(path, file, file.type);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Upload failed. Try again." }, { status: 502 });
  }
  return Response.json({ path }, { status: 201 });
}
