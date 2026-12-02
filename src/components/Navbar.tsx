import Link from "next/link";
import { CartButton } from "./cart/CartButton";
import { MobileMenu } from "./MobileMenu";
import { NavShell } from "./NavShell";
import { Wordmark } from "./Wordmark";

const links = [
  { href: "/catalogo", label: "Catálogo" },
  { href: "/#liquidacion", label: "Liquidación" },
  { href: "/#gorras", label: "Gorras" },
  { href: "/#lanzamientos", label: "Lanzamientos" },
  { href: "/#envios", label: "Envíos" },
];

export function Navbar() {
  return (
    <NavShell>
      <nav
        aria-label="Principal"
        className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-6 px-5 md:h-20 md:px-10"
      >
        <Link href="/">
          <Wordmark className="h-11 md:h-14" />
          <span className="sr-only">, ir al inicio</span>
        </Link>
        <ul className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="font-display text-sm font-extrabold uppercase tracking-[0.14em] text-chalk/80 transition-colors hover:text-gold"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <CartButton />
          <MobileMenu links={links} />
        </div>
      </nav>
    </NavShell>
  );
}
