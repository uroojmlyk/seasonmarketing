// FILE PATH: app/layout.tsx   (REPLACE)
import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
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

export const metadata: Metadata = {
  title: "Season Marketing | Properties for Sale and Rent in Pakistan",
  description:
    "Search houses, plots, commercial properties and new projects across Pakistan. List your property and connect with buyers and tenants.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body>{children}</body>
    </html>
  );
}