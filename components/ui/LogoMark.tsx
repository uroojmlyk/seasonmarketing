// FILE PATH: components/ui/LogoMark.tsx   (REPLACE)
// Chhota nishan: "S" jis ke upar chhat hai, akela. Rang currentColor se (jaise text-brand-500).
// Poora naam chahiye to BrandLogo use karein. Yahi nishan app icon aur favicon me hai.
export default function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="-20 -14 140 140" aria-hidden="true" focusable="false" className={className}>
      <path d="M0 32L50 0L100 32V46H78V44L50 26L22 44V58H100V112H0V92H78V78H0Z" fill="currentColor" />
    </svg>
  );
}