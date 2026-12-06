import { CallDetails } from "@/components/site/call-details";
import { ClientResults } from "@/components/site/client-results";
import { Contact } from "@/components/site/contact";
import { Faq } from "@/components/site/faq";
import { Hero } from "@/components/site/hero";
import { HowItWorks } from "@/components/site/how-it-works";
import { MyStory } from "@/components/site/my-story";
import { Services } from "@/components/site/services";
import { TrackItPromo } from "@/components/site/trackit-promo";

/** The home page is a stack of sections, in the order a visitor reads them. */
export default function HomePage() {
  return (
    <>
      <Hero />
      <MyStory />
      <HowItWorks />
      <CallDetails />
      <Services />
      <ClientResults />
      <TrackItPromo />
      <Faq />
      <Contact />
    </>
  );
}
