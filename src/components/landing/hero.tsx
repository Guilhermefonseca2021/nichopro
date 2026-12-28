import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AntesDepois } from "@/components/antes-depois";
import { getNiche, homeNiches } from "@/lib/landing";
import { HeroSearch } from "./hero-search";
import { PromptTicket } from "./prompt-ticket";

const stats = [
  { value: "630", label: "prompts prontos" },
  { value: "14", label: "especialidades" },
  { value: "1 toque", label: "para copiar" },
];

const sideNiches = [getNiche("doceria"), getNiche("estetica")];

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-cream/10">
      <div aria-hidden className="np-grid-bg pointer-events-none absolute inset-0" />
      <div className="relative mx-auto grid w-full max-w-7xl gap-14 px-5 pb-20 pt-12 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-8 lg:pb-28 lg:pt-16">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-orange/40 bg-orange/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-orange">
            <span aria-hidden className="size-1.5 rounded-full bg-orange" />
            Biblioteca de prompts por nicho
          </p>

          <h1 className="mt-6 font-display text-[3.3rem] leading-[0.94] tracking-tight text-cream sm:text-7xl lg:text-[5rem]">
            Sua foto.
            <br />
            Design <span className="text-orange">nível agência.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-cream/75 sm:text-lg">
            Escolha o comando do seu nicho, copie e cole na IA junto com a foto
            do seu produto. O anúncio sai pronto — sem contratar designer e sem
            saber design.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/assinar"
              className="np-btn inline-flex h-12 items-center gap-2 rounded-xl bg-orange px-6 text-sm font-bold text-ink shadow-lg shadow-orange/20"
            >
              Quero acessar a biblioteca <ArrowRight size={16} aria-hidden />
            </Link>
            <a
              href="#exemplos"
              className="inline-flex h-12 items-center rounded-xl border border-cream/25 px-6 text-sm font-semibold text-cream transition hover:border-cream/50 hover:bg-cream/5"
            >
              Ver exemplos
            </a>
          </div>

          <HeroSearch niches={homeNiches} />

          <dl className="mt-9 grid max-w-lg grid-cols-3 border-y border-cream/10 py-4">
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className={`flex flex-col-reverse ${index === 0 ? "pr-4" : "border-l border-cream/10 pl-4 pr-4"}`}
              >
                <dt className="mt-1.5 text-xs text-cream/60">{stat.label}</dt>
                <dd className="whitespace-nowrap font-display text-2xl leading-none text-cream sm:text-3xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-[520px] lg:max-w-none">
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,0.66fr)] items-start gap-4 sm:gap-5">
            <div className="mt-6">
              <AntesDepois compacto />
            </div>
            <div className="flex flex-col gap-4 sm:gap-5">
              {sideNiches.map((niche) => (
                <figure
                  key={niche.slug}
                  className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-cream/10 bg-ink-soft"
                >
                  <Image
                    src={niche.image}
                    alt={`Anúncio de exemplo para ${niche.name}`}
                    fill
                    sizes="(min-width: 1024px) 200px, 32vw"
                    className="object-cover object-top"
                  />
                </figure>
              ))}
            </div>
          </div>

          <div className="relative z-10 mx-auto -mt-6 w-full max-w-[21rem] lg:absolute lg:-bottom-16 lg:-left-8 lg:mt-0 lg:max-w-[18rem]">
            <PromptTicket />
          </div>
        </div>
      </div>
    </section>
  );
}
