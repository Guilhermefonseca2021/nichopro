"use client";

import { useState } from "react";
import useSWR from "swr";
import { GraduationCap, PlayCircle } from "lucide-react";
import type { AulaComUrls } from "@/lib/aulas/aulas";

/**
 * Aba Tutorial (cliente aprovado): lista as aulas publicadas e toca
 * direto da signed URL do Storage/CDN (range requests do player
 * nativo, preload="metadata" — nada baixa antes do play).
 * SWR com dedupe de 5 min: reabrir a aba não bate no servidor.
 */
export function Tutorial({
  getAccessToken,
}: {
  getAccessToken: () => Promise<string | null>;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data, error, isLoading } = useSWR(
    "aulas-tutorial",
    async (): Promise<AulaComUrls[]> => {
      const token = await getAccessToken();
      const response = await fetch("/api/aulas", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const payload = (await response.json().catch(() => ({}))) as {
        aulas?: AulaComUrls[];
        error?: string;
      };
      if (!response.ok) throw new Error(payload.error ?? "Falha ao carregar as aulas.");
      return payload.aulas ?? [];
    },
    { dedupingInterval: 5 * 60 * 1000, revalidateOnFocus: false },
  );

  const aulas = data ?? [];
  const selected = aulas.find((aula) => aula.id === selectedId) ?? aulas[0] ?? null;

  return (
    <section className="mx-auto max-w-5xl">
      <div className="mb-6 flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-2xl bg-[#ff7a1a]/15 text-[#d95f06]">
          <GraduationCap size={22} />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold text-[#21182d]">Tutorial</h1>
          <p className="text-sm text-[#81788a]">
            Aprenda a usar a NichoPro passo a passo, em vídeo.
          </p>
        </div>
      </div>

      {isLoading && <p className="text-sm text-[#81788a]">Carregando aulas…</p>}
      {error && (
        <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error instanceof Error ? error.message : "Falha ao carregar as aulas."}
        </p>
      )}
      {!isLoading && !error && aulas.length === 0 && (
        <div className="rounded-3xl border border-dashed border-[#e7e2eb] bg-white p-10 text-center">
          <PlayCircle className="mx-auto text-[#c9bfd4]" size={40} />
          <p className="mt-3 font-bold text-[#30253b]">Nenhuma aula publicada ainda</p>
          <p className="mt-1 text-sm text-[#81788a]">
            As primeiras aulas do tutorial aparecem aqui assim que forem publicadas.
          </p>
        </div>
      )}

      {selected && (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="overflow-hidden rounded-3xl bg-[#170b24] shadow-sm">
            {selected.videoUrl ? (
              <video
                key={selected.id}
                className="aspect-video w-full bg-black"
                controls
                preload="metadata"
                poster={selected.posterUrl ?? undefined}
                src={selected.videoUrl}
              />
            ) : (
              <div className="grid aspect-video place-items-center text-sm text-white/70">
                Vídeo indisponível no momento.
              </div>
            )}
            <div className="p-5 text-[#fff7ea]">
              <h2 className="text-lg font-extrabold">{selected.titulo}</h2>
              {selected.descricao && (
                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-white/70">
                  {selected.descricao}
                </p>
              )}
            </div>
          </div>

          <ol className="space-y-2">
            {aulas.map((aula, index) => (
              <li key={aula.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(aula.id)}
                  className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition ${
                    aula.id === selected.id
                      ? "border-[#ff7a1a] bg-[#fff3e8]"
                      : "border-[#e7e2eb] bg-white hover:border-[#ffb27a]"
                  }`}
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#170b24] text-xs font-black text-[#ffb27a]">
                    {index + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold text-[#30253b]">
                      {aula.titulo}
                    </span>
                    {aula.descricao && (
                      <span className="block truncate text-xs text-[#81788a]">
                        {aula.descricao}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
