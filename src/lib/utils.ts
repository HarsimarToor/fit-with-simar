/** Joins class names, skipping empty ones: cn("a", false && "b", "c") → "a c". */
export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

/** 500 → "₱500", 2000 → "₱2,000" */
export function formatPeso(amount: number) {
  return `₱${amount.toLocaleString("en-PH")}`;
}
