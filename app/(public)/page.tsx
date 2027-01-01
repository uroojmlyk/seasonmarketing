// FILE PATH: app/(public)/page.tsx   (REPLACE)
// Home page ka sequence. Har section ka apna alag andaz, sab me sirf kaala, safed aur orange:
// 1 Hero: search + 3D building
// 2 What are you looking for: 5 bari tasveerein, kinare tak
// 3 Listings
// 4 3D tour: poori screen ki video
// 5 Shehar: logo wale ghar ki shakal me
// 6 Hum pehle check karte hain (orange)
// 7 Housing societies: asli naam aur qeematein
// 8 Apni property lagayein
// 9 Sawal
// NewProjectsSection (farzi "Sample Developer" projects) aur GuidesSection ab is page par nahi; files rehne dein.
import HeroSection from "@/features/home/components/HeroSection";
import QuickStartSection from "@/features/home/components/QuickStartSection";
import FeaturedSection from "@/features/home/components/FeaturedSection";
import Explore3DSection from "@/features/home/components/Explore3DSection";
import CitiesSection from "@/features/home/components/CitiesSection";
import TrustSection from "@/features/home/components/TrustSection";
import SocietiesSection from "@/features/home/components/SocietiesSection";
import SellCtaSection from "@/features/home/components/SellCtaSection";
import FaqSection from "@/features/home/components/FaqSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <QuickStartSection />
      <FeaturedSection />
      <Explore3DSection />
      <CitiesSection />
      <TrustSection />
      <SocietiesSection />
      <SellCtaSection />
      <FaqSection />
    </>
  );
}