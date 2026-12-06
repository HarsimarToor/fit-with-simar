import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "volt" | "outline" | "light";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-white hover:bg-ink/85",
  volt: "bg-volt text-volt-ink hover:brightness-95",
  outline: "border-2 border-ink text-ink hover:bg-ink hover:text-white",
  light: "border-2 border-white/30 text-white hover:border-white",
};

type Props = {
  href: string;
  children: ReactNode;
  variant?: Variant;
  /** true = opens another website in a new tab (e.g. Messenger) */
  external?: boolean;
  className?: string;
};

/** A link that looks like a button. 48 px tall so it's easy to tap on a phone. */
export function ButtonLink({
  href,
  children,
  variant = "primary",
  external = false,
  className,
}: Props) {
  const classes = cn(
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-base font-semibold transition",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt",
    variants[variant],
    className,
  );

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}
