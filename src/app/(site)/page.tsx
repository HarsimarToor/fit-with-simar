import { CallDetails } from "@/components/site/call-details";
import { ClientResults } from "@/components/site/client-results";
import { Contact } from "@/components/site/contact";
import { Faq } from "@/components/site/faq";
import { Hero } from "@/components/site/hero";
import { HowItWorks } from "@/components/site/how-it-works";
import { MyStory } from "@/components/site/my-story";
import { Services } from "@/components/site/services";
import { TrackItPromo } from "@/components/site/trackit-promo";
import { site } from "@/config/site";
import { getPublicCatalog, type PublicCatalog } from "@/server/services/catalog.service";
import { listPublicResults } from "@/server/services/testimonial.service";

/**
 * The home page is a stack of sections, in the order a visitor reads them.
 *
 * Prices, plans and results come from the database. The page is still built
 * once and served as static HTML (fast); saving in the admin rebuilds it.
 */
export default async function HomePage() {
  const [catalog, results] = await Promise.all([getPublicCatalog(), listPublicResults()]);

  return (
    <>
      <script
        type="application/ld+json"
        // Structured data: tells Google this is a coaching service, with its price and FAQ.
        dangerouslySetInnerHTML={{ __html: jsonLd(catalog) }}
      />
      <Hero call={catalog.call} />
      <MyStory />
      <HowItWorks pricePhp={catalog.call.pricePhp} />
      <CallDetails call={catalog.call} />
      <Services plans={catalog.plans} />
      <ClientResults results={results} />
      <TrackItPromo />
      <Faq />
      <Contact />
    </>
  );
}

function jsonLd({ call }: PublicCatalog) {
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "ProfessionalService",
      name: site.name,
      description: site.description,
      url: site.url,
      image: `${site.url}/opengraph-image`,
      areaServed: { "@type": "Country", name: "Philippines" },
      founder: { "@type": "Person", name: "Harsimar Singh Toor", alternateName: site.coach },
      sameAs: [site.contact.facebook, site.contact.tiktok].filter((url) => !url.includes("REPLACE")),
      makesOffer: {
        "@type": "Offer",
        name: call.name,
        description: call.description,
        price: call.pricePhp,
        priceCurrency: "PHP",
        url: `${site.url}/book`,
        availability: "https://schema.org/InStock",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: site.faq.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    },
  ];
  // "<" escaped so text from the database can never close the <script> tag.
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
