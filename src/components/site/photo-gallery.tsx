import Image from "next/image";
import { site } from "@/config/site";

/** All your before and now photos with captions, inside the "My story" section. */
export function PhotoGallery() {
  const { photos, startKg, nowKg } = site.transformation;
  const rows = [
    {
      label: `Before · ${startKg} kg`,
      photos: photos.before,
      highlight: false,
    },
    { label: `Now · ${nowKg} kg`, photos: photos.after, highlight: true },
  ].filter((row) => row.photos.length > 0);

  if (rows.length === 0) return null;

  return (
    <div className="mt-12 space-y-10">
      {rows.map((row) => (
        <div key={row.label}>
          <h3
            className={
              row.highlight ? "text-volt mb-3 font-bold" : "mb-3 font-bold"
            }
          >
            {row.label}
          </h3>
          <ul className="grid grid-cols-3 gap-2 sm:gap-4">
            {row.photos.map((photo) => (
              <li key={photo.src}>
                <figure>
                  <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-white/5">
                    <Image
                      src={photo.src}
                      alt={photo.caption}
                      fill
                      sizes="(min-width: 1024px) 320px, 31vw"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="mt-2 text-xs leading-snug text-white/70 sm:text-sm">
                    {photo.caption}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
