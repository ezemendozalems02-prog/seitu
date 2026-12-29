import type { Metadata, Viewport } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";
import type { ReactNode } from "react";
import { brand } from "@/data/brand";
import { StoreProvider } from "@/hooks/useStore";
import "@/styles/globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

const title = `${brand.fullName} · ${brand.tagline}`;
const description = `${brand.headline} ${brand.subheadline} Carta digital y pedidos por WhatsApp.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  applicationName: brand.name,
  keywords: ["heladería", "helados en Virreyes", "delivery de helado", "Sei Tu", brand.name],
  openGraph: {
    type: "website",
    locale: "es_AR",
    siteName: brand.name,
    title,
    description,
    images: [{ url: brand.shareImage, width: 1200, height: 630, alt: `${brand.name} — ${brand.tagline}` }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [brand.shareImage],
  },
};

export const viewport: Viewport = {
  themeColor: "#542416",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-AR" className={`${playfair.variable} ${dmSans.variable}`}>
      <body>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
