// FILE PATH: app/layout.tsx   (REPLACE)
import type { Metadata, Viewport } from "next";
import { Archivo, Inter, Plus_Jakarta_Sans } from "next/font/google";
import { config } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";
import "./globals.css";

config.autoAddCss = false;

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
// Headings ke liye saaf, professional font (pehle Bricolage tha jo "funky" lagta tha)
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

// Home page ki bari headings ke liye: chaura (wide) architectural font. Sirf "font-wide" class wali jagah lagta hai.
const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  axes: ["wdth"],
  display: "swap",
});

// Site ka poora pata: WhatsApp / Facebook preview tasveer ke liye zaroori (relative link nahi chalta).
// Vercel par Environment Variable: NEXT_PUBLIC_SITE_URL = https://aap-ka-domain.com
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

const SITE_TITLE = "Season Marketing | Properties for Sale and Rent in Pakistan";
const SITE_DESC =
  "Search houses, plots, commercial properties and new projects across Pakistan. List your property and connect with buyers and tenants.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: SITE_TITLE,
  description: SITE_DESC,
  applicationName: "Season Marketing",
  // Link share karne par card (WhatsApp, Facebook, LinkedIn, X). Har page apna title / image de sakta hai.
  openGraph: {
    type: "website",
    siteName: "Season Marketing",
    locale: "en_PK",
    url: "/",
    title: "Season Marketing: Pakistan's trusted property portal",
    description: "Verified homes, plots, societies and new projects. Every owner's CNIC and papers are checked before a listing goes live.",
    images: [{ url: "/og/og-home.jpg", width: 1200, height: 630, alt: "Season Marketing: Pakistan's trusted property portal" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Season Marketing: Pakistan's trusted property portal",
    description: "Verified homes, plots, societies and new projects across Pakistan.",
    images: ["/og/og-home.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#0f1311",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable} ${archivo.variable}`}>
      <body>{children}</body>
    </html>
  );
}