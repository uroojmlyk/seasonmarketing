// FILE PATH: app/(public)/page.tsx   (REPLACE)
// Home page ka sequence aur har section ka rang (naya design):
// 1 Hero: showreel video + search aur sab filters (night)
// 2 Start with what you need (marble)
// 3 Featured listings rail (stone)
// 4 3D towers: apartment ghar baithe chuno (night)
// 5 Search by city (marble)
// 6 Har listing check hoti hai (stone)
// 7 New projects (night)
// 8 Owners aur agents ke liye (tasveer)
// 9 Guides (marble)
// 10 FAQ + aakhri qadam (stone)
// Purane sections (MarqueeStrip, HomeTour, CategoriesSection, ProjectsSection, WantedSection,
// AppCtaSection, HowItWorksSection, FinalCtaSection) is page par nahi; files rehne dein ya delete kar dein.
import HeroSection from "@/features/home/components/HeroSection";
import QuickStartSection from "@/features/home/components/QuickStartSection";
import FeaturedSection from "@/features/home/components/FeaturedSection";
import Explore3DSection from "@/features/home/components/Explore3DSection";
import CitiesSection from "@/features/home/components/CitiesSection";
import TrustSection from "@/features/home/components/TrustSection";
import NewProjectsSection from "@/features/home/components/NewProjectsSection";
import SellCtaSection from "@/features/home/components/SellCtaSection";
import GuidesSection from "@/features/home/components/GuidesSection";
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
      <NewProjectsSection />
      <SellCtaSection />
      <GuidesSection />
      <FaqSection />
    </>
  );
}