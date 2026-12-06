import { ButtonLink } from "@/components/ui/button-link";
import { site } from "@/config/site";
import { formatPeso } from "@/lib/utils";

/** Fixed to the bottom of the screen on phones only (hidden from 640 px up),
 *  so the Book button is always under the visitor's thumb. */
export function MobileBookBar({ pricePhp }: { pricePhp: number }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-4 py-3 backdrop-blur sm:hidden">
      <ButtonLink
        href={site.booking.href}
        external={site.booking.external}
        className="w-full"
      >
        {site.booking.label} · {formatPeso(pricePhp)}
      </ButtonLink>
    </div>
  );
}
