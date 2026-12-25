"use client";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clapperboard,
  Copy,
  Heart,
  Pencil,
  Play,
  Plus,
  Search,
  X,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { promptShowsIn, type Niche, type Prompt, type PromptInput, type Subniche } from "@/lib/dashboard/types";
import { PromptEditor } from "@/components/dashboard/prompt-editor";
import { CoverImage } from "@/components/dashboard/cover-image";
import { CARDS_PAGE_SIZE, Pagination } from "@/components/dashboard/pagination";

type VideoLibraryProps = {
  niches: Niche[];
  subniches: Subniche[];
  prompts: Prompt[];
  isAdmin?: boolean;
  onSave?: (input: PromptInput, id?: string) => Promise<void>;
  onDelete?: (prompt: Prompt) => void;
  favorites: string[];
  onToggleFavorite: (promptId: string) => void;
};

function isGif(url?: string | null): boolean {
  return Boolean(url && /\.gif(\?|$)/i.test(url.trim()));
}

function hasVideo(prompt: Prompt): boolean {
  return promptShowsIn(prompt, "videos");
}

function VideoPromptCard({
  prompt,
  isFavorite,
  isAdmin,
  onOpen,
  onEdit,
  onDelete,
  onToggleFavorite,
}: {
  prompt: Prompt;
  isFavorite: boolean;
  isAdmin?: boolean;
  onOpen: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onToggleFavorite: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(prompt.prompt_text);
      setCopied(true);
      setCopyError(false);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopyError(true);
      window.setTimeout(() => setCopyError(false), 2500);
    }
  }

  function play() {
    void videoRef.current?.play().catch(() => undefined);
  }

  function pause() {
    videoRef.current?.pause();
  }

  return (
    <article className="group overflow-hidden rounded-2xl border border-[#f0e2d2] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-orange-950/5">
      <div
        className="relative aspect-[9/16] overflow-hidden bg-[#170b24]"
        onMouseEnter={play}
        onMouseLeave={pause}
        onTouchStart={play}
      >
        {prompt.video_url?.trim() ? (
          <video
            ref={videoRef}
            src={prompt.video_url}
            poster={prompt.image_url || undefined}
            muted
            loop
            playsInline
            preload="metadata"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={prompt.image_url} alt={prompt.title} className="absolute inset-0 h-full w-full object-cover" />
        )}
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Ver vídeo e prompt de ${prompt.title}`}
          className="absolute inset-0 block w-full text-left"
        >
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-md">
            <Play size={11} /> Vídeo de resultado
          </span>
        </button>
        {isAdmin && onDelete && (
          <button
            type="button"
            onClick={onDelete}
            className="absolute right-14 top-3 rounded-lg bg-black/50 px-2.5 py-1.5 text-[10px] font-semibold text-white hover:bg-rose-700"
          >
            Excluir
          </button>
        )}
        <button
          type="button"
          onClick={onToggleFavorite}
          aria-label={isFavorite ? "Remover dos favoritos" : "Favoritar"}
          className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-black/40 text-white backdrop-blur-md transition hover:bg-black/60"
        >
          <Heart
            size={17}
            className={isFavorite ? "fill-[#ff7a1a] text-[#ff7a1a]" : ""}
          />
        </button>
      </div>
      <div className="p-4">
        <button type="button" onClick={onOpen} className="block text-left">
          <h3 className="text-sm font-extrabold leading-snug text-[#21182d]">
            {prompt.title}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-[#81788a]">
            {prompt.description}
          </p>
        </button>
        <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className={`flex h-10 flex-1 items-center justify-center gap-2 rounded-xl text-xs font-black transition ${
            copied
              ? "bg-emerald-500 text-white"
              : "bg-[#ff7a1a] text-[#2a1400] hover:bg-[#ffb27a]"
          }`}
        >
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? "Prompt copiado!" : "Copiar prompt"}
        </button>
        {isAdmin && onEdit && (
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Editar ${prompt.title}`}
            className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#ffd9b3] text-[#ff7a1a] transition hover:bg-[#fff7ea]"
          >
            <Pencil size={15} />
          </button>
        )}
        </div>
        {copyError && (
          <p role="alert" className="mt-2 text-center text-[11px] text-rose-600">
            Não foi possível copiar. Abra o card e copie o prompt completo.
          </p>
        )}
      </div>
    </article>
  );
}

function VideoPromptDetail({
  prompt,
  subnicheName,
  isFavorite,
  isAdmin,
  onClose,
  onEdit,
  onDelete,
  onToggleFavorite,
}: {
  prompt: Prompt;
  subnicheName: string;
  isFavorite: boolean;
  isAdmin?: boolean;
  onClose: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onToggleFavorite: () => void;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(prompt.prompt_text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#150c20]/70 p-4 backdrop-blur-sm">
      <section
        role="dialog"
        aria-modal="true"
        aria-label={prompt.title}
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-7"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#e8660d]">
              {subnicheName} · Vídeo
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-[#21182d]">
              {prompt.title}
            </h2>
            <p className="mt-1.5 text-sm leading-6 text-[#81788a]">
              {prompt.description}
            </p>
          </div>
          <div className="flex shrink-0 gap-1">
            {isAdmin && onEdit && (
              <button
                type="button"
                onClick={onEdit}
                aria-label={`Editar ${prompt.title}`}
                className="grid size-9 place-items-center rounded-lg text-[#ff7a1a] transition hover:bg-[#fff7ea]"
              >
                <Pencil size={17} />
              </button>
            )}
            {isAdmin && onDelete && (
              <button
                type="button"
                onClick={onDelete}
                className="rounded-lg px-2.5 text-[11px] font-semibold text-rose-600 transition hover:bg-rose-50"
              >
                Excluir
              </button>
            )}
            <button
              type="button"
              onClick={onToggleFavorite}
              aria-label={isFavorite ? "Remover dos favoritos" : "Favoritar"}
              className="grid size-9 place-items-center rounded-lg text-[#81788a] transition hover:bg-[#fff7ea]"
            >
              <Heart
                size={18}
                className={isFavorite ? "fill-[#ff7a1a] text-[#ff7a1a]" : ""}
              />
            </button>
            <button
              type="button"
              aria-label="Fechar"
              onClick={onClose}
              className="grid size-9 place-items-center rounded-lg text-[#81788a] transition hover:bg-[#fff7ea]"
            >
              <X size={19} />
            </button>
          </div>
        </div>

        <div className="mx-auto aspect-[9/16] max-h-[60vh] overflow-hidden rounded-2xl bg-[#170b24]">
          {prompt.video_url?.trim() ? (
            <video
              src={prompt.video_url}
              poster={prompt.image_url || undefined}
              controls
              autoPlay
              muted
              loop
              playsInline
              className="h-full w-full object-cover"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={prompt.image_url} alt={prompt.title} className="h-full w-full object-cover" />
          )}
        </div>

        <details className="mt-4 rounded-2xl border border-[#f0e2d2] bg-[#fffaf2] px-4">
          <summary className="cursor-pointer list-none py-3.5 text-[11px] font-black uppercase tracking-[0.15em] text-[#e8660d] [&::-webkit-details-marker]:hidden">
            Ver prompt completo
          </summary>
          <p className="max-h-56 overflow-y-auto whitespace-pre-wrap pb-4 text-sm leading-6 text-[#30253b]">
            {prompt.prompt_text}
          </p>
        </details>

        <button
          type="button"
          onClick={() => void handleCopy()}
          className={`mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-black transition ${
            copied
              ? "bg-emerald-500 text-white"
              : "bg-[#ff7a1a] text-[#2a1400] hover:bg-[#ffb27a]"
          }`}
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
          {copied ? "Prompt copiado!" : "Copiar prompt"}
        </button>
      </section>
    </div>
  );
}

export function VideoLibrary({
  niches,
  subniches,
  prompts,
  favorites,
  isAdmin,
  onSave,
  onDelete,
  onToggleFavorite,
}: VideoLibraryProps) {
  const [selectedNicheId, setSelectedNicheId] = useState<string | null>(null);
  const [selectedSubnicheId, setSelectedSubnicheId] = useState<string | null>(
    null,
  );
  const [search, setSearch] = useState("");
  const [selectedPrompt, setSelectedPrompt] = useState<Prompt | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState<Prompt | null>(null);
  const [page, setPage] = useState(1);

  const videoPrompts = useMemo(() => prompts.filter(hasVideo), [prompts]);
  const countBySubniche = useMemo(() => {
    const counts = new Map<string, number>();
    for (const prompt of videoPrompts) {
      counts.set(prompt.subniche_id, (counts.get(prompt.subniche_id) ?? 0) + 1);
    }
    return counts;
  }, [videoPrompts]);

  const selectedNiche = niches.find((niche) => niche.id === selectedNicheId);
  const selectedSubniche = subniches.find(
    (subniche) => subniche.id === selectedSubnicheId,
  );
  const nicheSubniches = selectedNiche
    ? subniches.filter((subniche) => subniche.niche_id === selectedNiche.id)
    : [];
  const visiblePrompts = selectedSubniche
    ? videoPrompts.filter(
        (prompt) =>
          prompt.subniche_id === selectedSubniche.id &&
          prompt.title.toLowerCase().includes(search.trim().toLowerCase()),
      )
    : [];

  function back() {
    if (selectedSubnicheId) {
      setSelectedSubnicheId(null);
      setSearch("");
    } else {
      setSelectedNicheId(null);
    }
  }

  return (
    <div>
      <section className="relative overflow-hidden rounded-[26px] bg-[#170b24] p-6 text-white sm:p-9">
        <div className="absolute -right-10 -top-20 size-72 rounded-full bg-[#ff7a1a]/25 blur-3xl" />
        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-[#ffb27a]">
            <Clapperboard size={13} /> PROMPTS PARA VÍDEO
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-[-0.035em] sm:text-[38px]">
            Vídeos prontos para gerar.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/70">
            Escolha o nicho, depois a especialidade, e veja o vídeo de
            resultado de cada prompt antes de copiar.
          </p>
          {isAdmin && onSave && (
            <button
              type="button"
              onClick={() => setIsCreating(true)}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#ff7a1a] px-4 py-2.5 text-xs font-black text-[#2a1400] transition hover:brightness-110"
            >
              <Plus size={15} /> Novo card de vídeo/GIF
            </button>
          )}
        </div>
      </section>

      {(selectedNiche || selectedSubniche) && (
        <button
          type="button"
          onClick={back}
          className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#ffd9b3] bg-white px-4 py-2.5 text-xs font-black text-[#e8660d] transition hover:bg-[#fff7ea]"
        >
          <ArrowLeft size={15} />
          {selectedSubniche
            ? `Voltar para ${selectedNiche?.name ?? "especialidades"}`
            : "Voltar para os nichos"}
        </button>
      )}

      {!selectedNiche && (
        <>
          <p className="mt-8 text-[11px] font-bold uppercase tracking-[0.17em] text-[#e8660d]">
            Encontre sua área
          </p>
          <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#21182d]">
            Comece por um nicho
          </h2>
          <div className="np-stagger mt-4 grid gap-4 sm:grid-cols-2">
            {niches.map((niche) => {
              const subs = subniches.filter(
                (subniche) => subniche.niche_id === niche.id,
              );
              const count = subs.reduce(
                (total, subniche) =>
                  total + (countBySubniche.get(subniche.id) ?? 0),
                0,
              );
              return (
                <button
                  key={niche.id}
                  type="button"
                  onClick={() => setSelectedNicheId(niche.id)}
                  className="group overflow-hidden rounded-3xl border border-[#f0e2d2] bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex h-36">
                    {subs.slice(0, 4).map((subniche, index) => (
                      <div
                        key={subniche.id}
                        role="img"
                        aria-label={subniche.name}
                        className={`flex-1 bg-cover bg-center ${index > 0 ? "border-l-2 border-white" : ""}`}
                        style={{
                          backgroundImage: `url("${subniche.cover_image_url}")`,
                        }}
                      />
                    ))}
                    {subs.length === 0 && (
                      <div
                        className="flex-1 bg-cover bg-center"
                        style={{
                          backgroundImage: `url("${niche.cover_image_url}")`,
                        }}
                      />
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-3 p-4">
                    <span>
                      <span className="block text-base font-extrabold text-[#21182d]">
                        {niche.name}
                      </span>
                      <span className="mt-1 inline-block rounded-full bg-[#ff7a1a] px-2.5 py-0.5 text-[11px] font-black text-[#2a1400]">
                        {count} {count === 1 ? "prompt de vídeo" : "prompts de vídeo"}
                      </span>
                    </span>
                    <ArrowRight
                      size={18}
                      className="shrink-0 text-[#e8660d] transition-transform group-hover:translate-x-1"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </>
      )}

      {selectedNiche && !selectedSubniche && (
        <>
          <p className="mt-8 text-[11px] font-bold uppercase tracking-[0.17em] text-[#e8660d]">
            {selectedNiche.name}
          </p>
          <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#21182d]">
            Escolha a especialidade
          </h2>
          <div className="np-stagger mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {nicheSubniches.map((subniche) => {
              const count = countBySubniche.get(subniche.id) ?? 0;
              return (
                <button
                  key={subniche.id}
                  type="button"
                  onClick={() => setSelectedSubnicheId(subniche.id)}
                  className="group overflow-hidden rounded-2xl border border-[#f0e2d2] bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div
                    role="img"
                    aria-label={subniche.name}
                    className="relative h-36 overflow-hidden bg-[#24152f]"
                  >
                    <CoverImage src={subniche.cover_image_url} alt={subniche.name} />
                    <span className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#160c1e]/45" />
                  </div>
                  <div className="flex items-center justify-between gap-3 p-3.5">
                    <span>
                      <span className="block text-sm font-bold text-[#30253b]">
                        {subniche.name}
                      </span>
                      <span className="mt-1 block text-[11px] text-[#81788a]">
                        {count}{" "}
                        {count === 1 ? "prompt de vídeo" : "prompts de vídeo"}
                      </span>
                    </span>
                    <ArrowRight
                      size={16}
                      className="shrink-0 text-[#e8660d] transition-transform group-hover:translate-x-1"
                    />
                  </div>
                </button>
              );
            })}
          </div>
          {nicheSubniches.length === 0 && (
            <p className="mt-4 rounded-xl bg-white px-4 py-8 text-center text-sm text-[#81788a]">
              Nenhuma especialidade cadastrada neste nicho.
            </p>
          )}
        </>
      )}

      {selectedSubniche && (
        <>
          <div className="mt-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.17em] text-[#e8660d]">
                {selectedNiche?.name} · Vídeos
              </p>
              <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#21182d]">
                {selectedSubniche.name}
              </h2>
            </div>
            <label className="flex h-10 items-center gap-2 rounded-xl border border-[#f0e2d2] bg-white px-3.5">
              <Search size={15} className="text-[#e8660d]" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar prompt de vídeo"
                className="w-44 bg-transparent text-sm text-[#30253b] outline-none placeholder:text-[#b3a8c0]"
              />
            </label>
          </div>

          {visiblePrompts.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-[#f0e2d2] bg-white px-4 py-12 text-center text-sm text-[#81788a]">
              {search.trim()
                ? "Nenhum prompt de vídeo encontrado com essa busca."
                : "Ainda não há vídeos nesta especialidade. Novos prompts de vídeo entram toda semana."}
            </p>
          ) : (
            <div className="np-stagger mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
              {visiblePrompts.slice((Math.min(page, Math.max(1, Math.ceil(visiblePrompts.length / CARDS_PAGE_SIZE))) - 1) * CARDS_PAGE_SIZE, Math.min(page, Math.max(1, Math.ceil(visiblePrompts.length / CARDS_PAGE_SIZE))) * CARDS_PAGE_SIZE).map((prompt) => (
                <VideoPromptCard
                  key={prompt.id}
                  prompt={prompt}
                  isFavorite={favorites.includes(prompt.id)}
                  isAdmin={isAdmin}
                  onOpen={() => setSelectedPrompt(prompt)}
                  onEdit={onSave ? () => setEditingPrompt(prompt) : undefined}
                  onDelete={onDelete ? () => onDelete(prompt) : undefined}
                  onToggleFavorite={() => onToggleFavorite(prompt.id)}
                />
              ))}
            </div>
          )}
          <Pagination page={Math.min(page, Math.max(1, Math.ceil(visiblePrompts.length / CARDS_PAGE_SIZE)))} pageCount={Math.ceil(visiblePrompts.length / CARDS_PAGE_SIZE)} onPage={setPage} />
        </>
      )}

      {selectedPrompt && (
        <VideoPromptDetail
          prompt={selectedPrompt}
          subnicheName={selectedSubniche?.name ?? ""}
          isFavorite={favorites.includes(selectedPrompt.id)}
          isAdmin={isAdmin}
          onClose={() => setSelectedPrompt(null)}
          onEdit={onSave ? () => { setEditingPrompt(selectedPrompt); setSelectedPrompt(null); } : undefined}
          onDelete={onDelete ? () => { onDelete(selectedPrompt); setSelectedPrompt(null); } : undefined}
          onToggleFavorite={() => onToggleFavorite(selectedPrompt.id)}
        />
      )}
      {(isCreating || editingPrompt) && onSave && (
        <PromptEditor
          key={editingPrompt?.id ?? "new-video-prompt"}
          subniches={subniches}
          prompt={editingPrompt}
          defaultDisplayIn="videos"
          onClose={() => { setIsCreating(false); setEditingPrompt(null); }}
          onSave={onSave}
        />
      )}
    </div>
  );
}