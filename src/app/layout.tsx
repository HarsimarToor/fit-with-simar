import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { site } from "@/config/site";
import "./globals.css";

// Next.js downloads the font at build time and serves it from your own site:
// no flash of the wrong font, no request to Google from your visitors.
const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
  // The "wdth" axis lets headings use a wider, sportier version of the same font.
  axes: ["wdth"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} · 1-on-1 Assessment Calls`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  openGraph: {
    siteName: site.name,
    locale: "en_PH",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0e1013",
};

/** The root layout wraps every page: <html>, <body>, font and global CSS. */
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={archivo.variable}>
      <body className="min-h-dvh bg-white font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
