import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, JetBrains_Mono } from "next/font/google";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { LenisProvider } from "@/components/providers/LenisProvider";
import { PerformanceDebug } from "@/components/debug/PerformanceDebug";
import "./globals.css";

const editorialFont = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-editorial-loaded",
  display: "swap",
});

const monoFont = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono-loaded",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Yantrix — Premium Digital Experiences",
  description: "A world-class digital studio crafting cinematic WebGL experiences, enterprise-grade Next.js platforms, and robust backend architectures.",
  metadataBase: new URL("https://studio.example.com"),
  openGraph: {
    title: "Yantrix — Premium Digital Experiences",
    description: "Crafting cinematic WebGL experiences and enterprise platforms.",
    url: "https://studio.example.com",
    siteName: "Yantrix",
    images: [
      {
        url: "/og-image.jpg", // Placeholder
        width: 1200,
        height: 630,
        alt: "Studio OpenGraph Image",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Yantrix — Premium Digital Experiences",
    description: "Crafting cinematic WebGL experiences and enterprise platforms.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  }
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
  return (
    <html lang="en" className={`${editorialFont.variable} ${monoFont.variable}`}>
      <body>
        <LenisProvider>
          <MotionProvider>
            <Navbar />
            {children}
            <PerformanceDebug />
          </MotionProvider>
        </LenisProvider>
      </body>
    </html>
  );
}
