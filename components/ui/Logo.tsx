// FILE PATH: components/ui/Logo.tsx   (REPLACE)
// Link ke sath poora logo. dark = dark background (safed haroof), warna kaale haroof.
import Link from "next/link";
import BrandLogo from "@/components/ui/BrandLogo";

export default function Logo({
  dark = true,
  className = "",
}: {
  dark?: boolean;
  className?: string;
}) {
  return (
    <Link
      href="/"
      aria-label="Season Marketing home"
      className={`inline-flex shrink-0 items-center ${dark ? "text-white" : "text-ink"} ${className}`}
    >
      <BrandLogo className="h-9 sm:h-10" />
    </Link>
  );
}