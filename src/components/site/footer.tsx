import Link from "next/link";
import { site } from "@/config/site";

export function Footer() {
  return (
    <footer className="bg-ink px-5 pt-12 pb-28 text-white/70 sm:px-8 sm:pb-12">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-lg font-extrabold text-white">{site.name}</p>
          <p className="mt-2 max-w-md text-sm">
            Coaching is not medical advice. Results vary from person to person.
          </p>
        </div>
        <div className="flex flex-col gap-2 text-sm sm:items-end">
          <Link href="/policies" className="hover:text-white">
            Policies and privacy
          </Link>
          <p>
            © {new Date().getFullYear()} {site.name}
          </p>
        </div>
      </div>
    </footer>
  );
}
