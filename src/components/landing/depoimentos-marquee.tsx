"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { BadgeCheck, Quote } from "lucide-react";
import type { LandingDepoimento } from "@/lib/landing";

function iniciais(nome: string) {
  return nome
    .split(/\s+/)
    .map((parte) => parte[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

const CARD_W = 384;
const GAP = 20;
const STEP = CARD_W + GAP;
const SPEED = 55; // px por segundo

export function DepoimentosMarquee({
  depoimentos,
}: {
  depoimentos: LandingDepoimento[];
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);

  useEffect(() => {
    const track = trackRef.current;
    const wrap = wrapRef.current;
    if (!track || !wrap) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const loopWidth = STEP * depoimentos.length;
    let offset = 0;
    let last = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!pausedRef.current && !reduced) {
        offset = (offset + SPEED * dt) % loopWidth;
      }
      track.style.transform = `translate3d(${-offset}px, 0, 0)`;

      // o card que passa pelo meio salta maior; os das pontas encolhem
      const center = wrap.clientWidth / 2;
      const cards = track.children;
      for (let i = 0; i < cards.length; i++) {
        const card = cards[i] as HTMLElement;
        const cardCenter = i * STEP + CARD_W / 2 - offset;
        const dist = Math.abs(cardCenter - center);
        const t = Math.max(0, 1 - dist / (CARD_W * 1.6));
        const scale = 0.92 + t * t * 0.16;
        card.style.transform = `scale(${scale.toFixed(3)})`;
        card.style.opacity = `${(0.55 + t * 0.45).toFixed(3)}`;
        card.style.zIndex = t > 0.85 ? "2" : "1";
      }
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [depoimentos.length]);

  const items = [...depoimentos, ...depoimentos];

  return (
    <div
      ref={wrapRef}
      className="relative mt-10 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
      onMouseEnter={() => (pausedRef.current = true)}
      onMouseLeave={() => (pausedRef.current = false)}
      onTouchStart={() => (pausedRef.current = true)}
      onTouchEnd={() => (pausedRef.current = false)}
    >
      <div
        ref={trackRef}
        className="flex w-max items-stretch py-6 will-change-transform"
        style={{ gap: GAP }}
      >
        {items.map((depoimento, index) => {
          const destaque = depoimento.destaque;
          return (
            <figure
              key={`${depoimento.nome}-${index}`}
              aria-hidden={index >= depoimentos.length}
              className={`relative flex shrink-0 flex-col rounded-3xl p-7 will-change-transform ${
                destaque
                  ? "bg-ink text-cream ring-1 ring-ink"
                  : "bg-cream text-ink ring-1 ring-ink/10"
              }`}
              style={{ width: CARD_W }}
            >
              <Quote aria-hidden size={26} className="shrink-0 text-orange" />
              <blockquote
                className={`mt-4 flex-1 text-[15px] leading-relaxed ${
                  destaque ? "text-cream/90" : "text-ink/85"
                }`}
              >
                “{depoimento.texto}”
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                {depoimento.foto ? (
                  <Image
                    src={depoimento.foto}
                    alt={`Foto de ${depoimento.nome}`}
                    width={88}
                    height={88}
                    className="h-11 w-11 shrink-0 rounded-full object-cover ring-1 ring-ink/10"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                      destaque ? "bg-orange text-ink" : "bg-ink text-cream"
                    }`}
                  >
                    {iniciais(depoimento.nome)}
                  </span>
                )}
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
  );
}
