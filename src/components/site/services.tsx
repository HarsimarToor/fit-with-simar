import { Section } from "@/components/ui/section";
import { site } from "@/config/site";

/** Paid services offered after the call (diet plan, workout plan). */
export function Services() {
  return (
    <Section
      id="services"
      eyebrow="After your call"
      title="Want a plan made just for you?"
      intro="If you're ready to go further after the Assessment Call, these are built around you, not copied from a template."
      className="bg-mist"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {site.services.map((service) => (
          <article
            key={service.name}
            className="flex flex-col rounded-3xl bg-white p-6 transition hover:-translate-y-1 hover:shadow-xl sm:p-8"
          >
            {service.note && (
              <p className="mb-4 self-start rounded-full bg-mist px-3 py-1 text-xs font-semibold">
                {service.note}
              </p>
            )}
            <h3 className="text-xl font-bold">{service.name}</h3>
            <p className="mt-2 flex-1 text-muted">{service.description}</p>
            <p className="mt-6 font-semibold">{service.price}</p>
          </article>
        ))}
      </div>
    </Section>
  );
}
