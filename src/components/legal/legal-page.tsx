import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/logo";
import { LEGAL_UPDATED_LABEL } from "@/lib/legal";

/**
 * Layout único de Termos e Privacidade, na identidade da marca
 * (fundo #170b24, laranja #ff7a1a, creme #fff7ea, logo oficial).
 * As duas páginas usam este componente para nunca divergirem de visual.
 */
export function LegalPage({
  title,
  intro,
  version,
  otherHref,
  otherLabel,
  children,
}: {
  title: string;
  intro: string;
  version: string;
  otherHref: string;
  otherLabel: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-[#170b24] text-[#fff7ea]">
      {/* Brilho roxo discreto da marca, atrás do conteúdo. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_top,rgba(120,50,207,0.28),transparent_65%)]"
      />
      <div className="relative mx-auto w-full max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
        <header className="flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <Logo size={44} />
            <span className="text-2xl font-black tracking-tight">
              Nicho<span className="text-[#ff7a1a]">Pro</span>
            </span>
          </Link>
          <Link
            href="/"
            className="rounded-full border border-white/20 px-4 py-2 text-sm font-extrabold transition hover:bg-white/10"
          >
            Voltar ao site
          </Link>
        </header>

        <p className="mt-12 text-xs font-bold uppercase tracking-[0.18em] text-[#ffb27a]">
          Documento legal
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 leading-7 text-white/70">{intro}</p>
        <p className="mt-3 text-sm text-white/50">
          Última atualização: {LEGAL_UPDATED_LABEL} · Versão {version}
        </p>

        <div className="mt-10 space-y-8">{children}</div>

        <footer className="mt-14 border-t border-white/10 pt-6 text-sm text-white/60">
          <p>
            Veja também{" "}
            <Link
              href={otherHref}
              className="font-bold text-[#ffb27a] hover:underline"
            >
              {otherLabel}
            </Link>
            .
          </p>
          <nav className="mt-4 flex flex-wrap gap-x-5 gap-y-2 font-semibold">
            <Link href="/" className="hover:text-white">
              Início
            </Link>
            <Link href="/assinar" className="hover:text-white">
              Assinar
            </Link>
            <Link href="/entrar" className="hover:text-white">
              Entrar
            </Link>
          </nav>
        </footer>
      </div>
    </main>
  );
}

export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h2 className="text-lg font-extrabold text-[#fff7ea]">{title}</h2>
      <div className="mt-2 space-y-3 leading-7 text-white/75">{children}</div>
    </section>
  );
}
