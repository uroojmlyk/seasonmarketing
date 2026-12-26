// FILE PATH: components/ui/LogoMark.tsx   (REPLACE)
// Season Marketing ka chhota nishan: "o" aur us par chhat (wahi jo poore logo me "season" ke "o" par hai).
// Koi dabba nahi. Rang currentColor se aata hai (jaise text-brand-500), is liye har jagah ek rang ka saaf nishan.
// Poora naam chahiye to BrandLogo use karein. Yahi nishan social media profile aur app icon me hai.
export default function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="198.13 -106.85 108.85 108.85" aria-hidden="true" focusable="false" className={className}>
      <path d="M252.60 1.90Q245.40 1.90 239.90-0.40Q234.40-2.70 230.60-6.65Q226.80-10.60 224.85-15.60Q222.90-20.60 222.90-26L222.90-28.10Q222.90-33.70 224.95-38.75Q227-43.80 230.85-47.75Q234.70-51.70 240.20-53.95Q245.70-56.20 252.60-56.20Q259.50-56.20 265-53.95Q270.50-51.70 274.35-47.75Q278.20-43.80 280.20-38.75Q282.20-33.70 282.20-28.10L282.20-26Q282.20-20.60 280.25-15.60Q278.30-10.60 274.50-6.65Q270.70-2.70 265.20-0.40Q259.70 1.90 252.60 1.90M252.60-10Q257.70-10 261.20-12.25Q264.70-14.50 266.50-18.35Q268.30-22.20 268.30-27.10Q268.30-32.10 266.45-35.95Q264.60-39.80 261.05-42.05Q257.50-44.30 252.60-44.30Q247.70-44.30 244.15-42.05Q240.60-39.80 238.70-35.95Q236.80-32.10 236.80-27.10Q236.80-22.20 238.65-18.35Q240.50-14.50 244-12.25Q247.50-10 252.60-10" fill="currentColor" />
      <path d="M213.11 -58.57L252.55 -90.12L291.99 -58.57L299.18 -67.55L252.55 -104.85L205.92 -67.55Z" fill="currentColor" />
    </svg>
  );
}