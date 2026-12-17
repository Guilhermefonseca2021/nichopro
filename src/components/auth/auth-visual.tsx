import { BrandMark } from "./brand-mark";
import { landingImages } from "@/app/landing-images";

const cards = [
  { name: "Hamburgueria", image: landingImages.hamburgueria },
  { name: "Pizzaria", image: landingImages.pizzaria },
  { name: "Açaiteria", image: landingImages.acaiteria },
  { name: "Doceria", image: landingImages.doceria },
];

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
        <h1 className="mt-6 max-w-[520px] text-6xl font-black leading-[1.02] tracking-tight xl:text-7xl">
          Sua foto.
          <br />
          <span className="bg-gradient-to-r from-[#ff7a1a] to-[#ffb27a] bg-clip-text text-transparent">Design nível agência.</span>
        </h1>
        <p className="mt-6 max-w-[460px] text-lg leading-8 text-white/75">
          630 prompts prontos em 14 especialidades, com comandos novos toda semana.
        </p>
        <div className="mt-10 grid max-w-[520px] grid-cols-4 gap-3">
          {cards.map((card, index) => (
            <div
              key={card.name}
              role="img"
              aria-label={`Exemplo de design para ${card.name}`}
              className={`aspect-[3/4] rounded-2xl border border-white/15 bg-cover bg-[position:center_top] shadow-2xl shadow-black/40 ${index % 2 === 1 ? "mt-6" : ""}`}
              style={{ backgroundImage: `url("${card.image}")` }}
            />
          ))}
        </div>
      </div>
    </aside>
  );
}
