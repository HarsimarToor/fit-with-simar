import { Section } from "@/components/ui/section";
import { formatPeso } from "@/lib/utils";
import type { PublicCatalog } from "@/server/services/catalog.service";

/** Paid plans offered after the call. Edited in Admin → Services & prices. */
export function Services({ plans }: { plans: PublicCatalog["plans"] }) {
  if (plans.length === 0) return null;

  return (
    <Section
      id="services"
      eyebrow="After your call"
      title="Want a plan made just for you?"
      intro="If you're ready to go further after the Assessment Call, these are built around you, not copied from a template."
      className="bg-mist"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {plans.map((plan) => (
          <article
            key={plan.id}
            className="flex flex-col rounded-3xl bg-white p-6 transition hover:-translate-y-1 hover:shadow-xl sm:p-8"
          >
            <p className="mb-4 self-start rounded-full bg-mist px-3 py-1 text-xs font-semibold">
              Offered after your Assessment Call
            </p>
            <h3 className="text-xl font-bold">{plan.name}</h3>
            <p className="mt-2 flex-1 text-muted">{plan.description}</p>
            <p className="mt-6 font-semibold">
              {plan.pricePhp == null ? "Price shared after your call" : formatPeso(plan.pricePhp)}
            </p>
          </article>
        ))}
      </div>
    </Section>
  );
}
