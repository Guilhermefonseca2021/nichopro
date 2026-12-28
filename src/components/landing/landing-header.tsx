"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/logo";

const links = [
  { href: "#exemplos", label: "Exemplos" },
  { href: "#como-funciona", label: "Como funciona" },
  { href: "#nichos", label: "Nichos" },
  { href: "#planos", label: "Planos" },
  { href: "#duvidas", label: "Dúvidas" },
];

export function LandingHeader() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-cream/10 bg-ink/85 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <Link href="/" aria-label="NichoPro, início" className="flex items-center gap-2.5">
          <Logo size={38} />
          <span className="text-xl font-extrabold tracking-tight text-cream">
            Nicho<span className="text-orange">Pro</span>
          </span>
        </Link>

        <nav aria-label="Seções da página" className="hidden items-center gap-7 text-sm font-medium text-cream/70 lg:flex">
          {links.map((link) => (
            <a key={link.href} href={link.href} className="transition hover:text-cream">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/entrar"
            className="hidden rounded-full px-4 py-2 text-sm font-semibold text-cream/80 transition hover:text-cream sm:inline-flex"
          >
            Entrar
          </Link>
          <Link
            href="/assinar"
            className="np-btn hidden items-center rounded-full bg-orange px-5 py-2.5 text-sm font-bold text-ink sm:inline-flex"
          >
            Assinar
          </Link>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            onClick={() => setOpen((value) => !value)}
            className="grid size-10 place-items-center rounded-full border border-cream/20 text-cream lg:hidden"
          >
            {open ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
          </button>
        </div>
      </div>

      {open && (
        <div id="menu-mobile" className="border-t border-cream/10 bg-ink px-5 pb-6 pt-2 lg:hidden">
          <nav aria-label="Seções da página (menu mobile)" className="flex flex-col">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="border-b border-cream/10 py-3 text-base font-semibold text-cream/85"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-5 flex flex-col gap-2.5">
            <Link
              href="/assinar"
              onClick={() => setOpen(false)}
              className="flex justify-center rounded-full bg-orange px-5 py-3 text-sm font-bold text-ink"
            >
              Quero assinar
            </Link>
            <Link
              href="/entrar"
              onClick={() => setOpen(false)}
              className="flex justify-center rounded-full border border-cream/20 px-5 py-3 text-sm font-semibold text-cream"
            >
              Já sou cliente · Entrar
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
