import { notFound } from "next/navigation";

/**
 * Placeholder for pages that later parts will build.
 * Shows the 404 page, so unfinished pages are never visible to visitors.
 */
export default function NotBuiltYet(): never {
  notFound();
}
