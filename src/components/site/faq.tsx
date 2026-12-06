import { Plus } from "@/components/ui/icons";
import { Section } from "@/components/ui/section";
import { site } from "@/config/site";

/** Questions and answers. Uses the browser's built-in <details> element,
 *  so opening and closing needs no JavaScript at all. */
export function Faq() {
  return (
    <Section id="faq" eyebrow="FAQ" title="Questions people ask before booking">
      <div className="space-y-3">
        {site.faq.map((item) => (
          <details
            key={item.question}
            className="group rounded-2xl border border-line px-5 open:bg-mist"
          >
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg font-semibold">
              {item.question}
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-mist transition group-open:rotate-45 group-open:bg-volt">
                <Plus size={16} />
              </span>
            </summary>
            <p className="max-w-2xl pb-5 text-muted">{item.answer}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
