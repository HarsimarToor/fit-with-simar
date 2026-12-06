"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { adminNav, isActive } from "./nav-items";
import { SignOutButton } from "./sign-out-button";

/** Left-hand menu on tablets and desktops (hidden on phones). */
export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-line bg-white p-5 md:flex">
      <Link href="/admin" className="font-display text-lg font-extrabold">
        Fit with <span className="rounded bg-volt px-1.5 text-volt-ink">Simar</span>
      </Link>
      <nav aria-label="Admin" className="mt-8 flex-1">
        <ul className="space-y-1">
          {adminNav.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "flex min-h-11 items-center rounded-xl px-3 font-medium",
                  isActive(pathname, item.href) ? "bg-ink text-white" : "text-muted hover:bg-mist hover:text-ink",
                )}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <Link href="/" className="mb-2 text-sm text-muted hover:text-ink">
        View website ↗
      </Link>
      <SignOutButton />
    </aside>
  );
}
