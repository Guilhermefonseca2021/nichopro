import { Copy, Sparkles, Store } from "lucide-react";
import { steps } from "@/lib/landing";
import { SectionTag } from "./section-tag";

const icons = [Store, Copy, Sparkles];

export function ComoFuncionaSection() {
  return (
    <section id="como-funciona" className="np-reveal bg-cream text-ink">
      <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="max-w-2xl">
          <SectionTag tone="light">Como funciona</SectionTag>
          <h2 className="mt-5 font-display text-4xl leading-[1.02] tracking-tight sm:text-5xl">
            Do celular para o anúncio em 3 passos
          </h2>
        </div>

        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = icons[index] ?? Sparkles;
            return (
              <li
                key={step.title}
                className="flex flex-col rounded-3xl border border-ink/10 bg-white p-6 sm:p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-4xl leading-none text-orange">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="grid size-11 place-items-center rounded-xl bg-cream text-ink">
                    <Icon size={20} aria-hidden />
                  </span>
                </div>
                <h3 className="mt-6 text-xl font-bold tracking-tight">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-ink/70">{step.text}</p>
              </li>
            );
          })}
        </ol>

        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-ink/60">
          Funciona nas IAs mais usadas, inclusive nas versões gratuitas. O
          resultado pode variar conforme a IA e o plano que você usa.
        </p>
      </div>
    </section>
  );
}
