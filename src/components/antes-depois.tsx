"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { antesDepoisExemplos } from "@/lib/landing";

function Comparador({
  antes,
  depois,
  nome,
  compacto = false,
  preload = false,
}: {
  antes: string;
  depois: string;
  nome: string;
  compacto?: boolean;
  preload?: boolean;
}) {
  const [pos, setPos] = useState(50);
  const sizes = compacto
    ? "(min-width: 1024px) 300px, (min-width: 640px) 46vw, 58vw"
    : "(min-width: 1024px) 448px, (min-width: 640px) 448px, 90vw";

  return (
    <div
      className={`relative mx-auto aspect-[4/5] w-full select-none overflow-hidden border border-cream/10 bg-ink-soft shadow-2xl shadow-black/50 ${
        compacto ? "rounded-2xl" : "max-w-md rounded-[2rem]"
      }`}
    >
      <Image
        src={depois}
        alt={`Resultado do prompt: ${nome}`}
        fill
        sizes={sizes}
        preload={preload}
        fetchPriority={preload ? "high" : "auto"}
        className="object-cover object-center"
        draggable={false}
      />
      <Image
        src={antes}
        alt={`Foto original: ${nome}`}
        fill
        sizes={sizes}
        loading={preload ? "eager" : "lazy"}
        className="object-cover object-center"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        draggable={false}
      />
      <span className="absolute left-4 top-4 rounded-full bg-ink/70 px-3 py-1 text-xs font-bold uppercase tracking-wide text-cream backdrop-blur">
        {compacto ? "Antes" : "Sua foto"}
      </span>
      <span className="absolute right-4 top-4 rounded-full bg-orange px-3 py-1 text-xs font-bold uppercase tracking-wide text-ink">
        {compacto ? "Depois" : "Com o prompt"}
      </span>
      <div
        className="absolute inset-y-0 w-1 -translate-x-1/2 bg-cream shadow-[0_0_12px_rgba(0,0,0,.6)]"
        style={{ left: `${pos}%` }}
      >
        <span className="absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-cream text-lg font-black text-ink shadow-lg">
          ⇔
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(event) => setPos(Number(event.target.value))}
        aria-label={`Arraste para comparar antes e depois: ${nome}`}
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}

export function AntesDepois({ compacto = false }: { compacto?: boolean }) {
  const [atual, setAtual] = useState(0);
  const inicio = useRef<number | null>(null);
  const exemploAtual = antesDepoisExemplos[atual];

  if (compacto) {
    return <Comparador {...antesDepoisExemplos[0]} compacto preload />;
  }

  const ir = (indice: number) =>
    setAtual(Math.max(0, Math.min(antesDepoisExemplos.length - 1, indice)));

  return (
    <div className="mx-auto w-full max-w-md">
      <div
        className="overflow-hidden"
        onTouchStart={(event) => {
          inicio.current = event.touches[0].clientX;
        }}
        onTouchEnd={(event) => {
          if (inicio.current === null) return;
          const dx = event.changedTouches[0].clientX - inicio.current;
          inicio.current = null;
          // arrasto longo a partir da borda troca de exemplo; no meio, mexe na barrinha
          if (Math.abs(dx) > 90) ir(atual + (dx < 0 ? 1 : -1));
        }}
      >
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${atual * 100}%)` }}
        >
          {antesDepoisExemplos.map((exemplo) => (
            <div key={exemplo.slug} className="w-full shrink-0 px-0.5">
              <Comparador {...exemplo} />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-5 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => ir(atual - 1)}
          disabled={atual === 0}
          aria-label="Exemplo anterior"
          className="grid h-10 w-10 place-items-center rounded-full border border-cream/20 text-lg font-black text-cream transition enabled:hover:border-orange enabled:hover:text-orange disabled:opacity-30"
        >
          ‹
        </button>
        <div className="flex gap-2">
          {antesDepoisExemplos.map((exemplo, index) => (
            <button
              key={exemplo.slug}
              type="button"
              onClick={() => ir(index)}
              aria-label={`Ver exemplo: ${exemplo.nome}`}
              aria-current={index === atual ? "true" : undefined}
              className={`h-2.5 rounded-full transition-all ${
                index === atual ? "w-8 bg-orange" : "w-2.5 bg-cream/30"
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => ir(atual + 1)}
          disabled={atual === antesDepoisExemplos.length - 1}
          aria-label="Próximo exemplo"
          className="grid h-10 w-10 place-items-center rounded-full border border-cream/20 text-lg font-black text-cream transition enabled:hover:border-orange enabled:hover:text-orange disabled:opacity-30"
        >
          ›
        </button>
      </div>
      <p className="mt-3 text-center text-sm font-semibold text-cream/60">
        {exemploAtual.nome} · arraste para o lado para ver outro exemplo
      </p>
    </div>
  );
}
