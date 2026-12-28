import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { plans } from "@/lib/landing";
import { SectionTag } from "./section-tag";

export function PlanosSection() {
  return (
    <section id="planos" className="np-reveal bg-cream text-ink">
      <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="max-w-2xl">
          <SectionTag tone="light">Preço de lançamento</SectionTag>
          <h2 className="mt-5 font-display text-4xl leading-[1.02] tracking-tight sm:text-5xl">
            Menos de R$ 1 por dia para anunciar como agência
          </h2>
          <p className="mt-3 text-base leading-relaxed text-ink/70">
            Acesso completo à biblioteca, com novos comandos toda semana. Cancele
            quando quiser.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:gap-6">
          {plans.map((plan) => {
            const highlight = plan.highlighted;
            return (
              <article
                key={plan.id}
                className={`relative flex flex-col rounded-3xl p-7 sm:p-8 ${
                  highlight
                    ? "bg-ink text-cream ring-2 ring-orange"
                    : "bg-white text-ink ring-1 ring-ink/10"
                }`}
              >
                {highlight && (
                  <span className="absolute -top-3 right-6 rounded-full bg-orange px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-ink">
                    Mais escolhido
                  </span>
                )}

                <h3
                  className={`text-xs font-bold uppercase tracking-[0.16em] ${
                    highlight ? "text-orange" : "text-ember"
                  }`}
                >
                  {plan.name}
                </h3>

                <p className="mt-5 flex items-baseline gap-2">
                  <span
                    className={`font-display text-5xl leading-none ${
                      highlight ? "text-cream" : "text-ink"
                    }`}
                  >
                    {plan.price}
                  </span>
                  <span
                    className={`text-sm font-semibold ${
                      highlight ? "text-cream/60" : "text-ink/60"
                    }`}
                  >
                    {plan.period}
                  </span>
                </p>

                <p className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                  <span
                    className={`line-through ${
                      highlight ? "text-cream/45" : "text-ink/45"
                    }`}
                  >
                    {plan.oldPrice}
                  </span>
                  {plan.badge && (
                    <span className="rounded-full bg-orange/15 px-2 py-0.5 text-xs font-bold text-ember">
                      {plan.badge}
                    </span>
                  )}
                </p>

                <p
                  className={`mt-2 text-sm font-semibold ${
                    highlight ? "text-orange" : "text-ember"
                  }`}
                >
                  {plan.detail}
                </p>

                <ul
                  className={`mt-6 flex-1 space-y-2.5 text-sm ${
                    highlight ? "text-cream/80" : "text-ink/75"
                  }`}
                >
                  {plan.items.map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <Check
                        size={16}
                        aria-hidden
                        className={`mt-0.5 shrink-0 ${highlight ? "text-orange" : "text-ember"}`}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={plan.href}
                  className={`mt-7 inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold transition ${
                    highlight
                      ? "np-btn bg-orange text-ink shadow-lg shadow-orange/25"
                      : "border border-ink/20 text-ink hover:border-ink/45 hover:bg-ink/5"
                  }`}
                >
                  {plan.cta} <ArrowRight size={16} aria-hidden />
                </Link>
              </article>
            );
          })}
        </div>

        <p className="mt-6 text-center text-sm text-ink/60">
          Pagamento no Pix ou cartão · Acesso liberado na hora · 7 dias de garantia
        </p>

        <div className="mt-10 grid gap-6 rounded-2xl border border-ink/10 bg-white p-6 sm:grid-cols-2 sm:p-7">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-ink/50">
              O que a NichoPro entrega hoje
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink/75">
              Os prompts prontos e testados, atualizados toda semana. A geração
              da imagem acontece na IA que você escolher — você copia o comando,
              junta a foto do seu produto e recebe o anúncio.
            </p>
          </div>
          <div>
            <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-ember">
              Em breve
              <span className="rounded-full bg-orange/15 px-2 py-0.5 text-[10px] tracking-normal">
                novidade
              </span>
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink/75">
              Estamos trabalhando para você gerar a arte direto aqui dentro da
              NichoPro, sem sair do site. Quem assinar agora acompanha essa
              evolução de perto.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
