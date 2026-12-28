"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

type Item = { slug: string; name: string; count: number; image: string };

// Carrossel de exemplos: anda sozinho, mas o cliente pode arrastar
// para a esquerda ou direita para adiantar/voltar quando quiser.
export function CarrosselExemplos({ items }: { items: Item[] }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const arrastando = useRef(false);
  const inicioX = useRef(0);
  const inicioScroll = useRef(0);
  const pausadoAte = useRef(0);
  const pausado = useRef(false);
  const visivel = useRef(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    // Sem rolagem automática para quem prefere menos movimento; o arrasto continua.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        visivel.current = entry.isIntersecting;
      },
      { threshold: 0.1 },
    );
    observer.observe(el);

    let raf = 0;
    let ultimo = performance.now();
    const passo = (agora: number) => {
      const dt = Math.min(agora - ultimo, 64);
      ultimo = agora;
      if (!arrastando.current && !pausado.current && visivel.current && agora > pausadoAte.current) {
        el.scrollLeft += dt * 0.035;
        const metade = el.scrollWidth / 2;
        if (el.scrollLeft >= metade) el.scrollLeft -= metade;
      }
      raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  const normalizar = () => {
    const el = wrapRef.current;
    if (!el) return;
    const metade = el.scrollWidth / 2;
    if (el.scrollLeft >= metade) el.scrollLeft -= metade;
    if (el.scrollLeft < 0) el.scrollLeft += metade;
  };

  return (
    <div
      ref={wrapRef}
      role="region"
      tabIndex={0}
      aria-label="Exemplos de design por nicho — arraste para o lado ou use as setas para ver mais"
      className="mt-10 cursor-grab overflow-x-auto pb-2 [mask-image:linear-gradient(90deg,transparent,black_4%,black_96%,transparent)] [scrollbar-width:none] active:cursor-grabbing [&::-webkit-scrollbar]:hidden"
      onPointerDown={(event) => {
        arrastando.current = true;
        inicioX.current = event.clientX;
        inicioScroll.current = wrapRef.current?.scrollLeft ?? 0;
      }}
      onPointerMove={(event) => {
        if (!arrastando.current || !wrapRef.current) return;
        wrapRef.current.scrollLeft = inicioScroll.current - (event.clientX - inicioX.current);
        normalizar();
      }}
      onPointerUp={() => {
        arrastando.current = false;
        pausadoAte.current = performance.now() + 2500;
      }}
      onPointerLeave={() => {
        arrastando.current = false;
        pausado.current = false;
      }}
      onPointerEnter={() => {
        pausado.current = true;
      }}
      onFocus={() => {
        pausado.current = true;
      }}
      onBlur={() => {
        pausado.current = false;
      }}
      onScroll={normalizar}
    >
      <div className="flex w-max select-none gap-5 px-5 sm:px-8">
        {[...items, ...items].map((niche, index) => {
          const duplicado = index >= items.length;
          return (
            <figure key={`${niche.slug}-${index}`} aria-hidden={duplicado || undefined} className="w-52 shrink-0 sm:w-60">
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-[0_1px_0_rgba(23,11,36,0.06)]">
                <Image
                  src={niche.image}
                  alt={duplicado ? "" : `Exemplo de design para ${niche.name}`}
                  fill
                  sizes="(min-width: 640px) 240px, 208px"
                  className="object-cover"
                  draggable={false}
                />
              </div>
              <figcaption className="mt-3 flex items-baseline justify-between gap-2 text-sm font-bold text-ink">
                {niche.name}
                <span className="text-xs font-semibold text-ember">{niche.count} prompts</span>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </div>
  );
}
