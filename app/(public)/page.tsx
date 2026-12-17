// FILE PATH: app/(public)/page.tsx   (REPLACE)
// Home page ka sequence (user ki soch ke hisab se) aur har section ka rang:
// 1 Hero: 3D ghar ka tour + search (black)
// 2 Quick start: "kya chahiye?" ek click me sahi jagah (charcoal)
// 3 Featured: listings (sand)
// 4 Cities: apni city chuno (black)
// 5 Trust: fraud ka dar aur hum kya check karte hain (peach)
// 6 New projects (charcoal)
// 7 Owners aur agents ke liye (orange)
// 8 Guides: pehle jaanein, phir paise dein (sand)
// 9 FAQ + aakhri qadam (black)
// Purane sections (MarqueeStrip, HomeTour, CategoriesSection, ProjectsSection, WantedSection,
// AppCtaSection, HowItWorksSection, FinalCtaSection) ab is page par nahi; files rehne dein ya delete kar dein.
import HeroSection from "@/features/home/components/HeroSection";
import QuickStartSection from "@/features/home/components/QuickStartSection";
import FeaturedSection from "@/features/home/components/FeaturedSection";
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
      <CitiesSection />
      <TrustSection />
      <NewProjectsSection />
      <SellCtaSection />
      <GuidesSection />
      <FaqSection />
    </>
  );
}