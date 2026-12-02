"use client";

import Link from "next/link";
import { useRef } from "react";

type NavLink = { href: string; label: string };

/** Botón "Menú" y panel de pantalla completa con los links principales (solo celular). */
export function MobileMenu({ links }: { links: NavLink[] }) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        aria-haspopup="dialog"
        className="grid size-10 place-items-center rounded-full border border-chalk/20 bg-ink/40 backdrop-blur transition-colors hover:border-gold hover:text-gold md:hidden"
      >
        <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M4 7h16M4 12h16M4 17h10" />
        </svg>
        <span className="sr-only">Menú</span>
      </button>

      <dialog
        ref={ref}
        aria-label="Menú"
        onClick={(e) => e.target === ref.current && close()}
        className="m-0 h-dvh max-h-none w-full max-w-none animate-fade bg-ink text-chalk backdrop:bg-black/70 md:hidden"
      >
        <div className="flex h-full flex-col px-5 pb-10">
          <div className="flex h-16 items-center justify-end">
            <button type="button" onClick={close} aria-label="Cerrar menú" className="grid size-11 place-items-center text-3xl">
              ×
            </button>
          </div>
          <nav aria-label="Menú principal" className="mt-4">
            <ul className="grid gap-1">
              {links.map((l, i) => (
                <li key={l.href} className="animate-rise" style={{ animationDelay: `${60 + i * 50}ms` }}>
                  <Link
                    href={l.href}
                    onClick={close}
                    className="flex min-h-16 items-center border-b border-line font-display text-5xl font-black uppercase leading-none transition-colors hover:text-gold"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </dialog>
    </>
  );
}
