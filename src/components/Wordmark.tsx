import Image from "next/image";
import logo from "../../public/brand/logo-claro.png";

/**
 * Logo de Jersey World (versión clara para fondo oscuro, generada con scripts/build-logo.py).
 * El alto se controla con `className` (p. ej. "h-10"); el ancho sigue la proporción.
 */
export function Wordmark({ className = "h-10" }: { className?: string }) {
  return <Image src={logo} alt="Jersey World" sizes="120px" loading="eager" className={`w-auto ${className}`} />;
}
