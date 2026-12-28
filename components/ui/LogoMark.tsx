// FILE PATH: components/ui/LogoMark.tsx   (REPLACE)
// Chhota nishan: logo ke "A" wala ghar, akela. Rang currentColor se (jaise text-brand-500).
// Poora naam chahiye to BrandLogo use karein. Yahi nishan app icon aur favicon me hai.
export default function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="-41 -141.4 144 144.4" aria-hidden="true" focusable="false" className={className}>
      <path d="M0 0V-98.8L31 -138.4L62 -98.8V0H42.2V-40H19.8V0ZM18.8 -88.8h10.5v10.5h-10.5ZM18.8 -74.9h10.5v10.5h-10.5ZM32.7 -88.8h10.5v10.5h-10.5ZM32.7 -74.9h10.5v10.5h-10.5Z" fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}