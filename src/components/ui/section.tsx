import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  id?: string;
  eyebrow?: string;
  title: string;
  intro?: string;
  dark?: boolean;
  className?: string;
  children: ReactNode;
};

/** Every block on the home page uses this: same spacing, same heading style. */
export function Section({ id, eyebrow, title, intro, dark, className, children }: Props) {
  return (
    <section
      id={id}
      className={cn(
        "scroll-mt-20 px-5 py-16 sm:px-8 sm:py-24",
        dark ? "bg-ink text-white" : "bg-white text-ink",
        className,
      )}
    >
      <div className="mx-auto max-w-5xl">
        {eyebrow && (
          <p
            className={cn(
              "mb-3 text-sm font-semibold",
              dark ? "text-volt" : "text-muted",
            )}
          >
            {eyebrow}
          </p>
        )}
        <h2 className="font-display max-w-2xl text-3xl leading-tight font-extrabold text-balance sm:text-5xl">
          {title}
        </h2>
        {intro && (
          <p
            className={cn(
              "mt-4 max-w-2xl text-lg",
              dark ? "text-white/75" : "text-muted",
            )}
          >
            {intro}
          </p>
        )}
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}
