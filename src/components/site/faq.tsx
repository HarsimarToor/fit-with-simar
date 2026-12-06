import { Plus } from "@/components/ui/icons";
import { Section } from "@/components/ui/section";
import { site } from "@/config/site";

/** Questions and answers. Uses the browser's built-in <details> element,
 *  so opening and closing needs no JavaScript at all. */
export function Faq() {
  return (
    <Section id="faq" eyebrow="FAQ" title="Questions people ask before booking">
      <div className="divide-y divide-line border-y border-line">
        {site.faq.map((item) => (
          <details key={item.question} className="group py-2">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-2 text-lg font-semibold">
              {item.question}
              <Plus
                size={20}
                className="shrink-0 transition-transform group-open:rotate-45"
              />
            </summary>
            <p className="max-w-2xl pb-4 text-muted">{item.answer}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
