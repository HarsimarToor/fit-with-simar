import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/page-header";
import { SignOutButton } from "@/components/admin/sign-out-button";

export const metadata: Metadata = { title: "More" };

const links = [
  { href: "/admin/payments", label: "Payments", text: "Online payments from PayMongo" },
  { href: "/admin/services", label: "Services & prices", text: "The call price and your plans" },
  { href: "/admin/results", label: "Client results", text: "Before/after photos on the home page" },
  { href: "/", label: "View website ↗", text: "See what visitors see" },
];

/** Phones only: the sections that don't fit in the bottom bar. */
export default function MorePage() {
  return (
    <>
      <PageHeader title="More" />
      <ul className="mb-6 divide-y divide-line rounded-2xl bg-white">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="flex min-h-16 flex-col justify-center px-4 py-3 hover:bg-mist">
              <span className="font-semibold">{link.label}</span>
              <span className="text-sm text-muted">{link.text}</span>
            </Link>
          </li>
        ))}
      </ul>
      <SignOutButton className="min-h-12 w-full rounded-2xl bg-white px-4 text-left font-semibold text-red-700" />
    </>
  );
}
