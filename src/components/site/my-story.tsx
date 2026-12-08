import { PhotoGallery } from "./photo-gallery";
import { Section } from "@/components/ui/section";
import { site } from "@/config/site";

/** Your transformation as three numbers and a short timeline. */
export function MyStory() {
  const { startKg, nowKg, duration } = site.transformation;

  const stats = [
    { value: `${startKg} kg`, label: "Where I started" },
    { value: `+${nowKg - startKg} kg`, label: `Gained in ${duration}` },
    { value: `${nowKg} kg`, label: "Where I am now" },
  ];

  return (
    <Section
      id="story"
      eyebrow="My story"
      title="I know what it's like to not be happy with the way you look."
      intro="I didn't have special genetics or a big budget. I learned what actually makes a body grow, and I'll teach you the same."
      dark
    >
      <dl className="grid grid-cols-3 gap-3 sm:gap-6">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl bg-white/5 p-4 sm:p-6">
            <dt className="text-xs text-white/60 sm:text-sm">{stat.label}</dt>
            <dd className="font-display text-volt mt-1 text-2xl font-extrabold whitespace-nowrap sm:text-4xl">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>

      {/* Progress bar: start weight on the left, today's weight filled in volt. */}
      <div className="mt-8">
        <div className="h-3 overflow-hidden rounded-full bg-white/10">
          <div className="to-volt h-full w-full rounded-full bg-linear-to-r from-white/30" />
        </div>
        <div className="mt-2 flex justify-between text-sm text-white/60">
          <span>{startKg} kg</span>
          <span className="text-volt font-semibold">
            {nowKg} kg and counting
          </span>
        </div>
      </div>
      <PhotoGallery />
      <ol className="mt-12 space-y-6 border-l-2 border-white/15 pl-6">
        {site.milestones.map((milestone) => (
          <li key={milestone.label} className="relative">
            <span className="bg-volt absolute top-1.5 -left-[31px] size-3 rounded-full" />
            <p className="font-bold">
              {milestone.label}
              {milestone.weightKg && (
                <span className="text-volt ml-2 font-semibold">
                  {milestone.weightKg} kg
                </span>
              )}
            </p>
            <p className="mt-1 max-w-xl text-white/75">{milestone.text}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
