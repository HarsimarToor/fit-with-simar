import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { MobileBookBar } from "@/components/site/mobile-book-bar";
import { getPublicCatalog } from "@/server/services/catalog.service";

/** Layout for public pages: header on top, footer at the bottom, and a
 *  "Book a call" bar fixed to the bottom of the screen on phones. */
export default async function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { call } = await getPublicCatalog();
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
      <MobileBookBar pricePhp={call.pricePhp} />
    </>
  );
}
