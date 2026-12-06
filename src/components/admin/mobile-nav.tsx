"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { isActive, mobileNav } from "./nav-items";

/** Bottom tab bar on phones, where your thumb is. */
export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Admin"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="grid grid-cols-5">
        {mobileNav.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className={cn(
                "flex min-h-14 flex-col items-center justify-center text-xs font-semibold",
                isActive(pathname, item.href) ? "text-ink" : "text-muted",
              )}
            >
              <span
                className={cn(
                  "mb-1 h-1 w-6 rounded-full",
                  isActive(pathname, item.href) ? "bg-volt" : "bg-transparent",
                )}
              />
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
