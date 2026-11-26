import Link from "next/link";
import { NavShell } from "./NavShell";
import { Wordmark } from "./Wordmark";

const links = [
  { href: "/catalogo", label: "Catálogo" },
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
        <Link href="/" aria-label="Jersey World, inicio">
          <Wordmark />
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
        <Link
          href="/carrito"
          className="flex h-10 items-center gap-2 rounded-full border border-chalk/20 bg-ink/40 px-4 font-display text-sm font-extrabold uppercase tracking-[0.12em] backdrop-blur transition-colors hover:border-gold hover:text-gold"
        >
          <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 7h12l-1 13H7L6 7Z" />
            <path d="M9 7a3 3 0 0 1 6 0" />
          </svg>
          Carrito
        </Link>
      </nav>
    </NavShell>
  );
}
