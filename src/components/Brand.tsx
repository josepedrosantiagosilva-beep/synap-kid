import Link from "next/link";
export function BrandLink() {
  return (<Link href="/" className="flex items-center gap-2 text-xl font-extrabold" aria-label="Synap Kid — página inicial">
    <img src="/logo-icon.png" alt="" width={44} height={44} className="h-11 w-11 object-contain" />
    <span><span className="text-ink">Synap</span><span className="text-brand-red">K</span><span className="text-brand-yellow">i</span><span className="text-brand-blue">d</span></span></Link>);
}
export function FullLogo({ className = "w-full max-w-md" }: { className?: string }) {
  return <img src="/logo.png" alt="Synap Kid — Cuidar, compreender e desenvolver." className={`mx-auto h-auto ${className}`} />;
}
