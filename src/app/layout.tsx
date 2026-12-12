import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/format";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-manrope", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Avora Print — Online Printing Services in India | Make Your Brand Tangible",
    template: "%s | Avora Print",
  },
  description:
    "Premium online printing and customisation from Avora Brands — business cards, stationery, custom packaging, labels, T-shirts, corporate gifts and signage, delivered across India.",
  applicationName: "Avora Print",
  openGraph: { type: "website", siteName: "Avora Print", locale: "en_IN", images: ["/images/share-avora.jpg"] },
  twitter: { card: "summary_large_image" },
  icons: { icon: [{ url: "/favicon.ico" }, { url: "/images/favicon-192.png", sizes: "192x192" }], apple: "/images/favicon-192.png" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${inter.variable} ${manrope.variable}`}>
      <body>{children}</body>
    </html>
  );
}
