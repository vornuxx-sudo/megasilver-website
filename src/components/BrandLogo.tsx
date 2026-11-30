/** Mega Silver logo (white version for dark backgrounds). */
export function BrandLogo({ className = "h-12" }: { className?: string }) {
  return <img src="/logo-ms.png" alt="Mega Silver Jewelry" className={`w-auto object-contain ${className}`} />;
}
