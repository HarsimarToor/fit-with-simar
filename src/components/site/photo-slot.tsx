import Image from "next/image";
import { cn } from "@/lib/utils";

type Props = {
  src: string | null;
  alt: string;
  label: string;
  weightKg: number;
  highlight?: boolean;
};

/** One before/after card. Shows the photo if you've added one,
 *  otherwise a placeholder with the weight so the layout still works. */
export function PhotoSlot({ src, alt, label, weightKg, highlight }: Props) {
  return (
    <figure
      className={cn(
        "relative aspect-[3/4] overflow-hidden rounded-3xl",
        highlight ? "bg-volt text-volt-ink" : "bg-mist text-ink",
      )}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(min-width: 768px) 260px, 45vw"
          className="object-cover"
          priority
        />
      ) : (
        <div className="flex h-full items-center justify-center">
          <span className="text-5xl font-extrabold tracking-tight sm:text-6xl">
            {weightKg}
            <span className="ml-1 text-xl font-bold">kg</span>
          </span>
        </div>
      )}
      <figcaption className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-ink">
        <span>{label}</span>
        <span>{weightKg} kg</span>
      </figcaption>
    </figure>
  );
}
