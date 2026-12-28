import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { homeNiches as niches } from "@/lib/landing";
import { SectionTag } from "./section-tag";

export function NichosSection() {
  return (
    <section id="nichos" className="np-reveal">
      <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="max-w-2xl">
          <SectionTag>14 especialidades</SectionTag>
          <h2 className="mt-5 font-display text-4xl leading-[1.02] tracking-tight sm:text-5xl">
            Feito para o seu negócio
          </h2>
          <p className="mt-3 text-base leading-relaxed text-cream/70">
            Comandos escritos para a realidade de cada especialidade — não é
            prompt genérico traduzido. Escolha o seu e veja os prompts prontos.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
          {niches.map((niche) => (
            <article
              key={niche.slug}
              id={`nicho-${niche.slug}`}
              className="np-spot group relative overflow-hidden rounded-2xl border border-cream/10 bg-ink-soft"
            >
              <div className="relative aspect-[4/5]">
                <Image
                  src={niche.image}
                  alt={`Anúncio de exemplo para ${niche.name}`}
                  fill
                  sizes="(min-width: 1280px) 296px, (min-width: 768px) 33vw, 50vw"
                  className="object-cover object-top transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
                <span className="absolute right-3 top-3 rounded-full bg-ink/80 px-2.5 py-1 text-[11px] font-semibold text-cream/90 backdrop-blur">
                  {niche.count} prompts
                </span>
              </div>
              <h3 className="absolute inset-x-3.5 bottom-3.5 text-sm font-bold leading-tight text-cream sm:text-base">
                {niche.name}
              </h3>
            </article>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-cream/10 bg-ink-soft p-5 sm:p-6">
          <p className="max-w-xl text-sm leading-relaxed text-cream/75 sm:text-base">
            Todos os <strong className="font-bold text-cream">630 prompts</strong>{" "}
            ficam liberados na assinatura — inclusos os comandos novos de cada
            semana.
          </p>
          <Link
            href="/assinar"
            className="np-btn inline-flex items-center gap-2 rounded-xl bg-orange px-5 py-3 text-sm font-bold text-ink"
          >
            Acessar a biblioteca <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
