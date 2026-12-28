"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { promptDestaque } from "@/lib/landing";

export function PromptTicket() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(promptDestaque.text);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <aside
      aria-label={`Exemplo de prompt para ${promptDestaque.niche}`}
      className="np-ticket w-full rounded-2xl p-4 sm:p-5 lg:-rotate-2"
    >
      <header className="flex items-center justify-between gap-3">
        <span className="rounded-full bg-ink px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-cream">
          {promptDestaque.niche}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ember">exemplo</span>
      </header>

      <p className="mt-3 border-t border-dashed border-ink/25 pt-3 font-mono text-xs leading-relaxed text-ink/85">
        {promptDestaque.text}
      </p>

      <footer className="mt-3.5 flex items-center justify-between gap-3 border-t border-dashed border-ink/25 pt-3.5">
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-ink px-3.5 py-2 text-xs font-bold text-cream transition hover:bg-ink-soft"
        >
          {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
          {copied ? "Prompt copiado" : "Copiar exemplo"}
        </button>
        <span className="text-right text-[11px] leading-tight text-ink/60">
          cole na sua IA
        </span>
      </footer>

      <p role="status" aria-live="polite" className="sr-only">
        {copied ? "Prompt de exemplo copiado." : ""}
      </p>
    </aside>
  );
}
