import Image from "next/image";
import { seasonal } from "@/lib/landing";
import { SectionTag } from "./section-tag";

export function NovidadesSection() {
  return (
    <section className="np-reveal border-y border-cream/10 bg-ink-soft/60">
      <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="max-w-2xl">
          <SectionTag>Atualização semanal</SectionTag>
          <h2 className="mt-5 font-display text-4xl leading-[1.02] tracking-tight sm:text-5xl">
            Novidades toda semana
          </h2>
          <p className="mt-3 text-base leading-relaxed text-cream/70">
            Comandos novos entram na biblioteca semanalmente — inclusive para as
            próximas datas do calendário.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {seasonal.map((item) => (
            <article
              key={item.slug}
              className="group relative min-h-56 overflow-hidden rounded-2xl border border-cream/10"
            >
              <Image
                src={item.image}
                alt={`Coleção ${item.title}: ${item.text}`}
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/45 to-transparent" />
              <div className="relative flex min-h-56 flex-col justify-end p-5">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-orange">
                  Coleção
                </span>
                <h3 className="mt-1 font-display text-2xl leading-none text-cream">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-snug text-cream/75">{item.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
