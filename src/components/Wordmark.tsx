/** Logotipo provisional en texto. Se reemplaza por el logo real cuando esté en SVG. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`flex flex-col font-display font-black uppercase leading-[0.8] ${className}`}>
      <span className="text-[1.35rem] tracking-[0.02em]">Jersey</span>{" "}
      <span className="text-[1.35rem] tracking-[0.02em] text-gold">World</span>
    </span>
  );
}
