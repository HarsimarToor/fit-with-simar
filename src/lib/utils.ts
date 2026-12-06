/** Joins class names, skipping empty ones: cn("a", false && "b", "c") → "a c". */
export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

/** 500 → "₱500", 2000 → "₱2,000" */
export function formatPeso(amount: number) {
  return `₱${amount.toLocaleString("en-PH")}`;
}

/** Makes text safe to put inside HTML (used in emails). */
export function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
