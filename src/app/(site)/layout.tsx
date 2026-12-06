import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { MobileBookBar } from "@/components/site/mobile-book-bar";

/** Layout for public pages: header on top, footer at the bottom, and a
 *  "Book a call" bar fixed to the bottom of the screen on phones. */
export default function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
      <MobileBookBar />
    </>
  );
}
