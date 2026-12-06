import { Mail, Message } from "@/components/ui/icons";
import { Section } from "@/components/ui/section";
import { site } from "@/config/site";

/** Ways to reach you outside the booking flow. */
export function Contact() {
  const { contact } = site;

  const channels = [
    { label: "Facebook", value: "Message me", href: contact.facebook, icon: Message },
    { label: "TikTok", value: "Watch my progress", href: contact.tiktok, icon: Message },
    { label: "Email", value: contact.email, href: `mailto:${contact.email}`, icon: Mail },
  ];

  return (
    <Section
      id="contact"
      eyebrow="Contact"
      title="Not sure yet? Just ask."
      className="bg-mist"
    >
      <ul className="grid gap-3 sm:grid-cols-3">
        {channels.map(({ label, value, href, icon: Icon }) => (
          <li key={label}>
            <a
              href={href}
              target={href.startsWith("mailto:") ? undefined : "_blank"}
              rel="noopener noreferrer"
              className="flex min-h-12 items-center gap-3 rounded-2xl bg-white p-4 hover:ring-2 hover:ring-ink"
            >
              <Icon size={20} />
              <span>
                <span className="block text-sm text-muted">{label}</span>
                <span className="block font-semibold break-all">{value}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
