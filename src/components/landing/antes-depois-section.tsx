import Link from "next/link";
import { Check } from "lucide-react";
import { AntesDepois } from "@/components/antes-depois";
import { SectionTag } from "./section-tag";

const beneficios = [
  "Produto preservado",
  "Cenário e luz de estúdio",
  "Composição de anúncio",
];

export function AntesDepoisSection() {
  return (
    <section className="relative overflow-hidden bg-ink-soft/50">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:py-24">
        <div>
          <SectionTag>Antes e depois real</SectionTag>
          <h2 className="mt-5 font-display text-4xl leading-[1.02] tracking-tight sm:text-5xl">
            A mesma foto. Outro nível de anúncio.
          </h2>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-cream/70">
            Essa arte saiu de um prompt da biblioteca, usando só a foto original
            do hambúrguer — sem designer, sem Photoshop. Arraste para comparar:
            o produto continua o mesmo, o design é que muda tudo.
          </p>

          <ul className="mt-7 grid gap-3 sm:grid-cols-3">
            {beneficios.map((beneficio) => (
              <li key={beneficio} className="flex items-start gap-2 text-sm font-semibold text-cream/85">
                <Check size={16} aria-hidden className="mt-0.5 shrink-0 text-orange" />
                {beneficio}
              </li>
            ))}
          </ul>

          <Link
            href="/assinar"
            className="np-btn mt-8 inline-flex items-center gap-2 rounded-xl bg-orange px-6 py-3.5 text-sm font-bold text-ink shadow-lg shadow-orange/20"
          >
            Quero esse resultado
          </Link>
        </div>

        <AntesDepois />
      </div>
    </section>
  );
}
