import Image from "next/image";
import Link from "next/link";
import { BrandMark } from "./brand-mark";
import { getNiche } from "@/lib/landing";

const cards = [getNiche("hamburgueria"), getNiche("pizzaria"), getNiche("acaiteria"), getNiche("doceria")];

export function AuthVisual() {
  return (
    <aside className="relative hidden min-h-screen overflow-hidden bg-[#170b24] px-12 py-10 text-[#fff7ea] lg:flex lg:flex-col xl:px-16">
      <div className="pointer-events-none absolute -left-40 top-0 size-[480px] rounded-full bg-[#7832cf]/35 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 top-40 size-[420px] rounded-full bg-[#ff7a1a]/25 blur-3xl" />
      <div className="relative z-10">
        <BrandMark light />
        <span className="mt-14 flex w-fit rounded-full border border-[#ff7a1a]/40 bg-[#ff7a1a]/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#ffb27a]">
          Biblioteca de prompts por nicho
        </span>
        <h1 className="mt-6 max-w-[520px] font-display text-6xl leading-[1.02] tracking-tight xl:text-7xl">
          Sua foto.
          <br />
          <span className="text-[#ff7a1a]">Design nível agência.</span>
        </h1>
        <p className="mt-6 max-w-[460px] text-lg leading-8 text-white/75">
          630 prompts prontos em 14 especialidades, com comandos novos toda semana.
        </p>
        <div className="mt-10 grid max-w-[520px] grid-cols-4 gap-3">
          {cards.map((card, index) => (
            <Link
              key={card.slug}
              href="/"
              aria-label={`Nicho ${card.name}`}
              className={`relative aspect-[3/4] overflow-hidden rounded-2xl border border-white/15 shadow-2xl shadow-black/40 ${
                index % 2 === 1 ? "mt-6" : ""
              }`}
            >
              <Image
                src={card.image}
                alt={`Exemplo de design para ${card.name}`}
                fill
                sizes="(min-width: 1280px) 120px, 100px"
                className="object-cover object-top"
              />
            </Link>
          ))}
        </div>
      </div>
    </aside>
  );
}
