import { faqs } from "@/lib/landing";
import { SectionTag } from "./section-tag";

export function FaqSection() {
  return (
    <section id="duvidas" className="np-reveal mx-auto w-full max-w-4xl px-5 py-16 sm:px-8 lg:py-20">
      <SectionTag>Dúvidas frequentes</SectionTag>
      <h2 className="mt-5 font-display text-4xl leading-[1.02] tracking-tight sm:text-5xl">
        Perguntas frequentes
      </h2>

      <div className="mt-8 divide-y divide-cream/10 overflow-hidden rounded-2xl border border-cream/10 bg-ink-soft">
        {faqs.map((faq) => (
          <details key={faq.question} className="group px-5 sm:px-6">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left font-semibold text-cream [&::-webkit-details-marker]:hidden">
              <span>{faq.question}</span>
              <span
                aria-hidden
                className="grid size-7 shrink-0 place-items-center rounded-full border border-cream/20 text-orange transition group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="max-w-3xl pb-5 text-[15px] leading-relaxed text-cream/70">
              {faq.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
