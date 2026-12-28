"use client";

import { useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Search } from "lucide-react";
import type { LandingNiche } from "@/lib/landing";
import { focusNiche } from "./niche-focus";

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function HeroSearch({ niches }: { niches: LandingNiche[] }) {
  const inputId = useId();
  const listboxId = `${inputId}-sugestoes`;
  const inputRef = useRef<HTMLInputElement>(null);
  const [term, setTerm] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState("");

  const matches = useMemo(() => {
    const query = normalize(term);
    if (!query) return [];
    return niches
      .filter((niche) => normalize([niche.name, ...niche.keywords].join(" ")).includes(query))
      .slice(0, 5);
  }, [niches, term]);

  const showList = open && term.trim().length > 0;

  const choose = (niche: LandingNiche) => {
    setTerm(niche.name);
    setOpen(false);
    setStatus(`Nicho ${niche.name} destacado na lista. ${niche.count} prompts disponíveis.`);
    focusNiche(niche.slug);
    inputRef.current?.blur();
  };

  const goToNiches = (message: string) => {
    setStatus(message);
    setOpen(false);
    const target = document.getElementById("nichos");
    if (!target) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top = target.getBoundingClientRect().top + window.scrollY - 96;
    window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (matches.length > 0) {
      choose(matches[active] ?? matches[0]);
      return;
    }
    const query = term.trim();
    goToNiches(query ? `Nenhum nicho com "${query}". Veja todos os nichos.` : "Veja todos os nichos.");
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!showList || matches.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => (index + 1) % matches.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => (index - 1 + matches.length) % matches.length);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div className="mt-8 max-w-xl">
      <form
        role="search"
        onSubmit={submit}
        className="relative flex items-center gap-1.5 rounded-2xl border border-cream/15 bg-cream/[0.05] p-1.5 transition focus-within:border-orange/60"
      >
        <label htmlFor={inputId} className="sr-only">
          Buscar nicho na biblioteca
        </label>
        <Search size={18} aria-hidden className="ml-2.5 shrink-0 text-cream/50" />
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          name="busca"
          value={term}
          onChange={(event) => {
            setTerm(event.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 120)}
          onKeyDown={onKeyDown}
          placeholder="Digite seu nicho: hamburgueria, pizzaria, estética…"
          autoComplete="off"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={
            showList && matches[active] ? `${listboxId}-${matches[active].slug}` : undefined
          }
          className="w-full bg-transparent py-2 text-sm text-cream outline-none placeholder:text-cream/45 [&::-webkit-search-cancel-button]:hidden"
        />
        <button
          type="submit"
          className="np-btn inline-flex shrink-0 items-center rounded-xl bg-orange px-4 py-2.5 text-sm font-bold text-ink"
        >
          Buscar
        </button>

        {showList && (
          <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-cream/15 bg-ink-soft p-1.5 shadow-2xl shadow-black/50">
            {matches.length > 0 ? (
              <ul id={listboxId} role="listbox" aria-label="Nichos sugeridos">
                {matches.map((niche, index) => (
                  <li
                    key={niche.slug}
                    id={`${listboxId}-${niche.slug}`}
                    role="option"
                    aria-selected={index === active}
                  >
                    <button
                      type="button"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => choose(niche)}
                      onMouseEnter={() => setActive(index)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                        index === active ? "bg-orange text-ink" : "text-cream hover:bg-cream/10"
                      }`}
                    >
                      <span className="font-semibold">{niche.name}</span>
                      <span className={`text-xs ${index === active ? "text-ink/70" : "text-cream/55"}`}>
                        {niche.count} prompts
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p id={listboxId} className="px-3 py-3 text-sm text-cream/70">
                Nenhum nicho com &ldquo;{term.trim()}&rdquo;.{" "}
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => goToNiches("Veja todos os nichos.")}
                  className="font-semibold text-orange underline underline-offset-4"
                >
                  Ver todos
                </button>
              </p>
            )}
          </div>
        )}
      </form>

      <div className="mt-3 flex flex-wrap gap-2">
        {niches.slice(0, 6).map((niche) => (
          <button
            key={niche.slug}
            type="button"
            onClick={() => choose(niche)}
            aria-label={`${niche.name}: ${niche.count} prompts. Destacar nicho na lista`}
            className="rounded-full border border-cream/15 bg-cream/[0.04] px-3 py-1.5 text-xs font-semibold text-cream/80 transition hover:border-orange/60 hover:text-cream"
          >
            {niche.name} <span className="text-cream/45">+{niche.count}</span>
          </button>
        ))}
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {status}
      </p>
    </div>
  );
}
