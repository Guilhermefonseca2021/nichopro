import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CarrosselExemplos } from "@/components/carrossel-exemplos";
import { homeNiches as niches } from "@/lib/landing";
import { SectionTag } from "./section-tag";

export function ExemplosSection() {
  return (
    <section id="exemplos" className="np-reveal bg-cream pb-14 text-ink">
      <div className="mx-auto w-full max-w-7xl px-5 pt-16 sm:px-8 lg:pt-20">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="max-w-2xl">
            <SectionTag tone="light">Galeria</SectionTag>
            <h2 className="mt-5 font-display text-4xl leading-[1.02] tracking-tight sm:text-5xl">
              Designs que nascem de uma foto
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink/70">
              Cada arte abaixo saiu de um comando da biblioteca, usando só a foto
              do produto.
            </p>
          </div>
          <Link
            href="/assinar"
            className="inline-flex items-center gap-2 rounded-xl border border-ink/20 px-5 py-3 text-sm font-bold text-ink transition hover:border-ink/45 hover:bg-ink/5"
          >
            Ver a biblioteca completa <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
      </div>

      <CarrosselExemplos items={niches} />
    </section>
  );
}
