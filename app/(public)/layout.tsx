// FILE PATH: app/(public)/layout.tsx   (REPLACE)
import { Suspense } from "react";
import Navbar from "@/components/layout/Navbar";
import MobileTabBar from "@/components/layout/MobileTabBar";
import Footer from "@/components/layout/Footer";
import Chatbot from "@/components/ui/Chatbot";
import BrandLogo from "@/components/ui/BrandLogo";

// Navbar usePathname() use karta hai. Next 16 mein dynamic routes (jaise /properties/[slug])
// par ye hook Suspense ke andar hona zaroori hai, warna "Blocking Route" error aata hai.
// Fallback navbar jaisa hi dikhta hai, is liye page load par layout nahi uchhalta.
function NavbarFallback() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 px-2.5 pt-2.5 sm:px-4 lg:pt-3">
      <div className="mx-auto flex h-[58px] max-w-7xl items-center rounded-2xl bg-ink/70 pl-3 text-white ring-1 ring-white/20 backdrop-blur-lg sm:px-5 lg:h-[72px]">
        <BrandLogo className="h-[38px] max-[429px]:h-[33px] lg:h-[42px] xl:h-[48px]" />
      </div>
    </header>
  );
}

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={<NavbarFallback />}>
        <Navbar />
      </Suspense>

      <main>{children}</main>

      <div className="bg-ink pb-[calc(54px+env(safe-area-inset-bottom))] lg:pb-0">
        <Footer />
      </div>
      <Suspense fallback={null}>
        <MobileTabBar />
      </Suspense>
      <Chatbot />
    </>
  );
}