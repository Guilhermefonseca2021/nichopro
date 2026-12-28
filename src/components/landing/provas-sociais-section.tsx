import { BadgeCheck, Quote } from "lucide-react";
import { depoimentos } from "@/lib/landing";
import { AssinaturasRecentes } from "./assinaturas-recentes";
import { SectionTag } from "./section-tag";

function iniciais(nome: string) {
  return nome
    .split(/\s+/)
    .map((parte) => parte[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function ProvasSociaisSection() {
  return (
    <section id="provas-sociais" className="np-reveal bg-white text-ink">
      <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <SectionTag tone="light">Quem já está usando</SectionTag>
            <h2 className="mt-5 font-display text-4xl leading-[1.02] tracking-tight sm:text-5xl">
              Quem vende com a NichoPro não volta atrás
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink/70">
              Donos de negócio de 14 especialidades trocaram o designer caro e as
              horas no Canva por um comando copiado, colado e pronto para
              anunciar.
            </p>
          </div>
          <AssinaturasRecentes />
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {depoimentos.map((depoimento) => {
            const destaque = depoimento.destaque;
            return (
              <figure
                key={depoimento.nome}
                className={`flex flex-col rounded-3xl p-7 ${
                  destaque
                    ? "bg-ink text-cream ring-1 ring-ink"
                    : "bg-cream text-ink ring-1 ring-ink/10"
                }`}
              >
                <Quote
                  aria-hidden
                  size={26}
                  className="shrink-0 text-orange"
                />
                <blockquote
                  className={`mt-4 flex-1 text-[15px] leading-relaxed ${
                    destaque ? "text-cream/90" : "text-ink/85"
                  }`}
                >
                  “{depoimento.texto}”
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                      destaque ? "bg-orange text-ink" : "bg-ink text-cream"
                    }`}
                  >
                    {iniciais(depoimento.nome)}
                  </span>
                  <span>
                    <span className="flex items-center gap-1.5 text-sm font-bold">
                      {depoimento.nome}
                      <BadgeCheck
                        aria-label="Assinante verificado"
                        size={15}
                        className={destaque ? "text-orange" : "text-ember"}
                      />
                    </span>
                    <span
                      className={`block text-xs ${
                        destaque ? "text-cream/60" : "text-ink/60"
                      }`}
                    >
                      {depoimento.nicho} · {depoimento.cidade}
                    </span>
                  </span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
