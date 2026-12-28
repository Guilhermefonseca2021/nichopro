"use client";

import { useEffect, useState } from "react";
import { BadgeCheck, X } from "lucide-react";

type Assinatura = { nome: string; criadoEm: string; recente: boolean; tempo: string };

function tempoAtras(iso: string) {
  const minutos = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (minutos <= 1) return "agora mesmo";
  if (minutos < 60) return `há ${minutos} min`;
  const horas = Math.round(minutos / 60);
  if (horas < 24) return `há ${horas} h`;
  return `há ${Math.round(horas / 24)} dia(s)`;
}

// Notificações de novos assinantes reais (vindas de /api/prova-social).
// Sem assinatura recente de verdade, nada aparece.
// Timing sem exagero: primeiro popup após 4s, fica 6s na tela e o
// intervalo até o próximo varia de forma randômica entre 7s e 13s.
export function ProvaSocial() {
  const [lista, setLista] = useState<Assinatura[]>([]);
  const [indice, setIndice] = useState(0);
  const [visivel, setVisivel] = useState(false);
  const [fechado, setFechado] = useState(false);

  useEffect(() => {
    let ativo = true;
    fetch("/api/prova-social")
      .then((resposta) => resposta.json())
      .then((dados) => {
        if (ativo && Array.isArray(dados.assinaturas)) {
          setLista(
            dados.assinaturas.map((item: { nome: string; criadoEm: string }) => ({
              ...item,
              recente: Date.now() - new Date(item.criadoEm).getTime() < 60 * 60 * 1000,
              tempo: tempoAtras(item.criadoEm),
            })),
          );
        }
      })
      .catch(() => {});
    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    if (!lista.length || fechado) return;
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
          if (atual + 1 < lista.length) ciclo(atual + 1, false);
        }, 6000);
      }, espera);
    };

    ciclo(0, true);
    return () => {
      cancelado = true;
      clearTimeout(timer);
    };
  }, [lista, fechado]);

  if (!lista.length || fechado) return null;
  const atual = lista[indice];

  return (
    <div
      aria-live="polite"
      className={`fixed bottom-4 left-4 z-50 flex max-w-[320px] items-center gap-3 rounded-2xl bg-white p-3.5 pr-9 text-[#21182d] shadow-2xl shadow-black/30 ring-1 ring-black/5 transition-all duration-500 ${
        visivel ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
      }`}
    >
      <span
        aria-hidden="true"
        className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-[#21182d] text-base font-bold text-[#f5efe4]"
      >
        {atual.nome.charAt(0).toUpperCase()}
      </span>
      <p className="text-[13px] leading-snug">
        <strong>{atual.nome}</strong>{" "}
        {atual.recente ? "acabou de assinar a NichoPro" : "assinou a NichoPro"}
        <span className="mt-0.5 flex items-center gap-1 text-xs text-[#81788a]">
          <BadgeCheck aria-hidden size={13} className="text-emerald-600" />
          {atual.tempo} · assinatura verificada
        </span>
      </p>
      <button
        type="button"
        aria-label="Fechar notificação"
        onClick={() => setFechado(true)}
        className="absolute right-2 top-2 text-[#81788a] hover:text-[#21182d]"
      >
        <X aria-hidden size={15} />
      </button>
    </div>
  );
}
