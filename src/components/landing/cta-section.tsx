import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function CtaSection() {
  return (
    <section className="mx-auto w-full max-w-7xl px-5 pb-16 sm:px-8 lg:pb-24">
      <div className="relative overflow-hidden rounded-[2rem] bg-orange px-6 py-14 text-ink sm:px-12 sm:py-16 lg:px-16 lg:py-20">
        <div aria-hidden className="np-dots pointer-events-none absolute inset-0 opacity-20" />
        <div className="relative flex flex-col items-start gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-display text-4xl leading-[0.98] tracking-tight sm:text-5xl lg:text-6xl">
              Seu próximo anúncio já está a um comando de distância.
            </h2>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-ink/80">
              Entre na biblioteca, escolha o comando do seu nicho e gere hoje
              mesmo.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row lg:flex-col lg:items-stretch">
            <Link
              href="/assinar"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-ink px-7 py-4 text-sm font-bold text-cream transition hover:bg-ink-soft"
            >
              Quero acessar a biblioteca <ArrowRight size={16} aria-hidden />
            </Link>
            <Link
              href="/entrar"
              className="inline-flex items-center justify-center rounded-xl border border-ink/30 px-7 py-4 text-sm font-semibold text-ink transition hover:bg-ink/10"
            >
              Já sou cliente
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
