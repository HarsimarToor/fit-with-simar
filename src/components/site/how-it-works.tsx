import { Section } from "@/components/ui/section";
import { site } from "@/config/site";
import { formatPeso } from "@/lib/utils";

/** Three steps from "interested" to "on the call", so booking feels easy. */
export function HowItWorks({ pricePhp }: { pricePhp: number }) {
  const steps = [
    {
      title: "Pick a time",
      text: "Choose an afternoon or evening slot that suits you.",
    },
    {
      title: `Pay ${formatPeso(pricePhp)}`,
      text: "GCash, Maya or card. Your slot is confirmed as soon as it's paid.",
    },
    {
      title: `Join on ${site.call.platform}`,
      text: "You get the link right away. Join from your phone or laptop.",
    },
  ];

  return (
    <Section id="how" eyebrow="How it works" title="From booking to your call in 3 steps">
      <ol className="grid gap-4 sm:grid-cols-3">
        {steps.map((step, index) => (
          <li key={step.title} className="relative rounded-3xl bg-mist p-6">
            <span className="font-display flex size-11 items-center justify-center rounded-full bg-ink text-lg font-extrabold text-volt">
              {index + 1}
            </span>
            <h3 className="mt-5 text-xl font-bold">{step.title}</h3>
            <p className="mt-2 text-muted">{step.text}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
