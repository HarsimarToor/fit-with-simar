import Link from "next/link";
import { ButtonLink } from "@/components/ui/button-link";
import { site } from "@/config/site";

const links = [
  { href: "/#story", label: "My story" },
  { href: "/#how", label: "How it works" },
  { href: "/#call", label: "The call" },
  { href: "/#services", label: "Services" },
  { href: "/#trackit", label: "TRACK IT" },
  { href: "/#faq", label: "FAQ" },
];

/** Sticky top bar. On phones it shows just the name and a Book button;
 *  the section links appear from tablet width up. */
export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" className="font-display text-lg font-extrabold">
          Fit with <span className="rounded bg-volt px-1.5 text-volt-ink">Simar</span>
        </Link>

        <nav aria-label="Sections" className="hidden md:block">
          <ul className="flex items-center gap-6 text-sm font-medium text-muted">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-ink">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Phones already have the bottom Book bar, so this one starts at 640 px. */}
        <div className="hidden sm:block">
          <ButtonLink
            href={site.booking.href}
            external={site.booking.external}
            className="min-h-10 px-5 text-sm"
          >
            {site.booking.label}
          </ButtonLink>
        </div>
      </div>
    </header>
  );
}
