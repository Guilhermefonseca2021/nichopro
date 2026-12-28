import { depoimentos } from "@/lib/landing";
import { AssinaturasRecentes } from "./assinaturas-recentes";
import { DepoimentosMarquee } from "./depoimentos-marquee";
import { SectionTag } from "./section-tag";

export function ProvasSociaisSection() {
  return (
    <section id="provas-sociais" className="np-reveal bg-white pb-10 text-ink lg:pb-16">
      <div className="mx-auto w-full max-w-7xl px-5 pt-16 sm:px-8 lg:pt-24">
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

      </div>
      <DepoimentosMarquee depoimentos={depoimentos} />
    </section>
  );
}
