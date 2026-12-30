import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { MotionProvider } from "@/features/card/MotionContext";
import { Navbar } from "@/components/layout/Navbar";
import { MobileBottomBar } from "@/components/layout/MobileBottomBar";
import { SITE_URL, STUDIO_ADDRESS } from "@/lib/siteConfig";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["500"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Yantrix | ERP, Website and Software Development in Odisha",
  description:
    "Software that runs your business. ERP systems, fast search-ready websites, and custom software built in Odisha.",
  metadataBase: new URL(SITE_URL),
  openGraph: {
    title: "Yantrix | ERP, Website and Software Development in Odisha",
    description:
      "ERP, websites and custom software, built in Odisha.",
    url: "/",
    siteName: "Yantrix",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Yantrix | ERP, Website and Software Development in Odisha",
    description: "ERP, websites and custom software, built in Odisha.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Yantrix",
    url: SITE_URL,
    description: "ERP, website, and custom software development in Odisha.",
    address: {
      "@type": "PostalAddress",
      addressRegion: STUDIO_ADDRESS,
      addressCountry: "IN",
    },
  };

  return (
    <html lang="en-IN" className={`${cormorant.variable} ${manrope.variable}`}>
      <body>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-[#D6DEEC] focus:px-4 focus:py-2 focus:text-[#05070D]"
        >
          Skip to content
        </a>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />

        <MotionProvider>
          <Navbar />
          {children}
          <MobileBottomBar />
        </MotionProvider>
      </body>
    </html>
  );
}
