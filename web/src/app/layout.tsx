import type { Metadata, Viewport } from "next";
import { LenisProvider } from "@/components/providers/LenisProvider";
import { PerformanceDebug } from "@/components/debug/PerformanceDebug";
import "./globals.css";

export const metadata: Metadata = {
  title: "Studio — Premium Digital Experiences",
  description: "A world-class digital studio crafting cinematic WebGL experiences, enterprise-grade Next.js platforms, and robust backend architectures.",
  metadataBase: new URL("https://studio.example.com"),
  openGraph: {
    title: "Studio — Premium Digital Experiences",
    description: "Crafting cinematic WebGL experiences and enterprise platforms.",
    url: "https://studio.example.com",
    siteName: "Studio",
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
    title: "Studio — Premium Digital Experiences",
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
    <html lang="en">
      <body>
        <LenisProvider>
          {children}
          <PerformanceDebug />
        </LenisProvider>
      </body>
    </html>
  );
}
