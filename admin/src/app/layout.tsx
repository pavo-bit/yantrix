import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Yantrix Admin",
  description: "Yantrix admin panel",
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
