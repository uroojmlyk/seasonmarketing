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
    <header className="fixed inset-x-0 top-0 z-50 lg:px-4 lg:pt-3">
      <div className="mx-auto flex h-14 max-w-7xl items-center bg-ink px-4 text-white sm:px-6 lg:h-[68px] lg:rounded-2xl lg:px-5">
        <BrandLogo variant="line" className="h-[25px] lg:h-7 xl:h-[34px]" />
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