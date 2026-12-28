"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Quote, X } from "lucide-react";
import { depoimentos } from "@/lib/landing";

// Toaster de depoimentos: mostra foto, nome, nicho e um trecho do
// depoimento de quem já usa a NichoPro. Não é notificação de compra.
export function DepoimentoToaster() {
  const comFoto = useMemo(
    () => depoimentos.filter((depoimento) => depoimento.foto),
    [],
  );
  const [indice, setIndice] = useState(0);
  const [visivel, setVisivel] = useState(false);
  const [fechado, setFechado] = useState(false);

  useEffect(() => {
    if (!comFoto.length || fechado) return;
    let timer: ReturnType<typeof setTimeout>;
    let cancelado = false;

    const ciclo = (atual: number, primeiraVez: boolean) => {
      const espera = primeiraVez ? 4000 : 7000 + Math.random() * 6000;
      timer = setTimeout(() => {
        if (cancelado) return;
        setIndice(atual);
        setVisivel(true);
        timer = setTimeout(() => {
          if (cancelado) return;
          setVisivel(false);
          ciclo((atual + 1) % comFoto.length, false);
        }, 6000);
      }, espera);
    };

    ciclo(Math.floor(Math.random() * comFoto.length), true);
    return () => {
      cancelado = true;
      clearTimeout(timer);
    };
  }, [comFoto.length, fechado]);

  if (!comFoto.length || fechado) return null;
  const atual = comFoto[indice];

  return (
    <div
      aria-live="polite"
      className={`fixed bottom-4 left-4 z-50 flex max-w-[330px] items-start gap-3 rounded-2xl bg-white p-3.5 pr-9 text-[#21182d] shadow-2xl shadow-black/30 ring-1 ring-black/5 transition-all duration-500 ${
        visivel ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
      }`}
    >
      <Image
        src={atual.foto!}
        alt={`Foto de ${atual.nome}`}
        width={96}
        height={96}
        className="h-12 w-12 flex-none rounded-full object-cover ring-1 ring-black/10"
      />
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 text-[13px] font-bold leading-snug">
          {atual.nome}
          <span className="font-medium text-[#81788a]">
            · {atual.nicho} · {atual.cidade}
          </span>
        </p>
        <p className="mt-1 line-clamp-3 text-[13px] leading-snug text-[#4a4157]">
          <Quote aria-hidden size={12} className="mr-1 inline text-orange" />
          {atual.texto}
        </p>
      </div>
      <button
        type="button"
        aria-label="Fechar depoimento"
        onClick={() => setFechado(true)}
        className="absolute right-2 top-2 text-[#81788a] hover:text-[#21182d]"
      >
        <X aria-hidden size={15} />
      </button>
    </div>
  );
}
