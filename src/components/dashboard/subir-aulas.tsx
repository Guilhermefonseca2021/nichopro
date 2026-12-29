"use client";

import { useCallback, useState } from "react";
import useSWR from "swr";
import { Eye, EyeOff, Trash2, UploadCloud } from "lucide-react";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import {
  MAX_AULA_BYTES,
  type AulaComUrls,
} from "@/lib/aulas/aulas";

/**
 * Aba "Subir aulas" — SOMENTE admin (menu escondido p/ cliente e APIs
 * protegidas no servidor). O vídeo sobe DIRETO do navegador para o
 * Supabase Storage via signed upload URL, com barra de progresso; o
 * servidor só assina e grava os metadados. O poster é um frame
 * capturado no próprio navegador do admin (sem processamento no server).
 */

async function capturePoster(file: File): Promise<Blob | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.src = url;
    const done = (blob: Blob | null) => {
      URL.revokeObjectURL(url);
      resolve(blob);
    };
    video.onloadedmetadata = () => {
      video.currentTime = Math.min(1, (video.duration || 2) / 2);
    };
    video.onseeked = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = Math.min(640, video.videoWidth || 640);
        canvas.height = Math.round(
          canvas.width * ((video.videoHeight || 360) / (video.videoWidth || 640)),
        );
        canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => done(blob), "image/jpeg", 0.82);
      } catch {
        done(null);
      }
    };
    video.onerror = () => done(null);
  });
}

function uploadDirect(
  signedUrl: string,
  file: Blob,
  contentType: string,
  onProgress: (percent: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", signedUrl);
    xhr.setRequestHeader("Content-Type", contentType);
    xhr.setRequestHeader("x-upsert", "false");
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(new Error(`Upload recusado pelo Storage (HTTP ${xhr.status}).`));
    xhr.onerror = () => reject(new Error("Falha de rede no upload do vídeo."));
    xhr.send(file);
  });
}

export function SubirAulas({
  getAccessToken,
}: {
  getAccessToken: () => Promise<string | null>;
}) {
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [ordem, setOrdem] = useState(0);
  const [publicado, setPublicado] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [aulaToDelete, setAulaToDelete] = useState<AulaComUrls | null>(null);

  const request = useCallback(
    async (path: string, init: RequestInit = {}) => {
      const token = await getAccessToken();
      const response = await fetch(path, {
        ...init,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(init.headers ?? {}),
        },
      });
      const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;
      if (!response.ok) {
        throw new Error(
          typeof payload.error === "string" ? payload.error : "Falha na operação.",
        );
      }
      return payload;
    },
    [getAccessToken],
  );

  const { data: aulasData, mutate } = useSWR(
    "aulas-admin",
    async (): Promise<AulaComUrls[]> => {
      const payload = await request("/api/aulas?all=1");
      return (payload.aulas as AulaComUrls[]) ?? [];
    },
    {
      dedupingInterval: 60 * 1000,
      revalidateOnFocus: false,
      onError: (loadError) =>
        setError(loadError instanceof Error ? loadError.message : "Falha ao listar aulas."),
    },
  );
  const aulas = aulasData ?? [];
  const load = useCallback(async () => {
    await mutate();
  }, [mutate]);

  async function signedUpload(kind: "video" | "poster", blob: Blob, name: string) {
    const payload = await request("/api/aulas/upload-url", {
      method: "POST",
      body: JSON.stringify({
        kind,
        fileName: name,
        contentType: blob.type,
        size: blob.size,
      }),
    });
    await uploadDirect(
      payload.signedUrl as string,
      blob,
      blob.type,
      kind === "video" ? setProgress : () => undefined,
    );
    return payload.path as string;
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!file) {
      setError("Escolha o arquivo de vídeo (MP4 ou WebM).");
      return;
    }
    setBusy(true);
    setProgress(0);
    try {
      const storagePath = await signedUpload("video", file, file.name);
      let posterPath: string | null = null;
      const poster = await capturePoster(file);
      if (poster) {
        posterPath = await signedUpload("poster", poster, "poster.jpg").catch(
          () => null,
        );
      }
      await request("/api/aulas", {
        method: "POST",
        body: JSON.stringify({ titulo, descricao, ordem, publicado, storagePath, posterPath }),
      });
      setTitulo("");
      setDescricao("");
      setFile(null);
      setNotice(publicado ? "Aula publicada no Tutorial." : "Aula salva como rascunho.");
      await load();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Falha ao subir a aula.");
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  async function togglePublished(aula: AulaComUrls) {
    setError("");
    try {
      await request("/api/aulas", {
        method: "PATCH",
        body: JSON.stringify({ ...aula, publicado: !aula.publicado }),
      });
      await load();
    } catch (toggleError) {
      setError(toggleError instanceof Error ? toggleError.message : "Falha ao atualizar.");
    }
  }

  async function deleteAula() {
    if (!aulaToDelete) return;
    setBusy(true);
    try {
      await request(`/api/aulas?id=${encodeURIComponent(aulaToDelete.id)}`, {
        method: "DELETE",
      });
      setAulaToDelete(null);
      setNotice("Aula excluída.");
      await load();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Falha ao excluir.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto max-w-4xl">
      <div className="mb-6 flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-2xl bg-[#ff7a1a]/15 text-[#d95f06]">
          <UploadCloud size={22} />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold text-[#21182d]">Subir aulas</h1>
          <p className="text-sm text-[#81788a]">
            Só admin vê esta aba. O vídeo sobe direto para o armazenamento
            (MP4/WebM, até {Math.round(MAX_AULA_BYTES / 1024 / 1024)} MB).
          </p>
        </div>
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
      )}
      {notice && (
        <p className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>
      )}

      <form onSubmit={submit} className="space-y-4 rounded-3xl border border-[#e7e2eb] bg-white p-6 shadow-sm">
        <label className="block">
          <span className="text-sm font-bold text-[#30253b]">Título da aula</span>
          <input value={titulo} onChange={(e) => setTitulo(e.target.value)} required minLength={2} maxLength={160}
            className="mt-1 w-full rounded-xl border border-[#e7e2eb] px-3 py-2.5 text-sm outline-none focus:border-[#ff7a1a]"
            placeholder="Ex.: Como gerar sua primeira foto" />
        </label>
        <label className="block">
          <span className="text-sm font-bold text-[#30253b]">Descrição</span>
          <textarea value={descricao} onChange={(e) => setDescricao(e.target.value)} rows={3} maxLength={2000}
            className="mt-1 w-full rounded-xl border border-[#e7e2eb] px-3 py-2.5 text-sm outline-none focus:border-[#ff7a1a]"
            placeholder="O que o cliente aprende nesta aula" />
        </label>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block">
            <span className="text-sm font-bold text-[#30253b]">Ordem</span>
            <input type="number" value={ordem} onChange={(e) => setOrdem(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-[#e7e2eb] px-3 py-2.5 text-sm outline-none focus:border-[#ff7a1a]" />
          </label>
          <label className="flex items-end gap-2 pb-2 text-sm font-bold text-[#30253b]">
            <input type="checkbox" checked={publicado} onChange={(e) => setPublicado(e.target.checked)} className="size-4 accent-[#ff7a1a]" />
            Publicar no Tutorial
          </label>
          <label className="block">
            <span className="text-sm font-bold text-[#30253b]">Vídeo</span>
            <input type="file" accept="video/mp4,video/webm" required
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="mt-1 w-full text-sm text-[#81788a]" />
          </label>
        </div>
        {progress !== null && (
          <div>
            <div className="h-2.5 overflow-hidden rounded-full bg-[#f1edf5]">
              <div className="h-full bg-[#ff7a1a] transition-all" style={{ width: `${progress}%` }} />
            </div>
            <p className="mt-1 text-xs text-[#81788a]">Enviando direto para o armazenamento… {progress}%</p>
          </div>
        )}
        <button type="submit" disabled={busy}
          className="rounded-xl bg-[#ff7a1a] px-5 py-3 text-sm font-extrabold text-[#2a1400] shadow-lg shadow-[#ff7a1a]/25 transition hover:brightness-110 disabled:opacity-60">
          {busy ? "Subindo aula…" : "Subir aula"}
        </button>
      </form>

      <h2 className="mb-3 mt-8 text-lg font-extrabold text-[#21182d]">Aulas cadastradas</h2>
      {aulas.length === 0 ? (
        <p className="text-sm text-[#81788a]">Nenhuma aula ainda. Suba a primeira acima.</p>
      ) : (
        <ul className="space-y-2">
          {aulas.map((aula) => (
            <li key={aula.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#e7e2eb] bg-white p-4">
              <span className="grid size-9 place-items-center rounded-xl bg-[#170b24] text-xs font-black text-[#ffb27a]">{aula.ordem}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold text-[#30253b]">{aula.titulo}</span>
                <span className="block text-xs text-[#81788a]">
                  {aula.publicado ? "Publicada no Tutorial" : "Rascunho (cliente não vê)"}
                </span>
              </span>
              <button type="button" onClick={() => void togglePublished(aula)}
                className="flex items-center gap-1.5 rounded-lg border border-[#e7e2eb] px-3 py-2 text-xs font-bold text-[#4c4356] hover:bg-[#fff7ea]">
                {aula.publicado ? <EyeOff size={14} /> : <Eye size={14} />}
                {aula.publicado ? "Despublicar" : "Publicar"}
              </button>
              <button type="button" onClick={() => setAulaToDelete(aula)} aria-label={`Excluir ${aula.titulo}`}
                className="rounded-lg p-2 text-[#81788a] hover:bg-rose-50 hover:text-rose-600">
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <ConfirmationModal
        isOpen={Boolean(aulaToDelete)}
        title="Excluir aula?"
        text={aulaToDelete ? `A aula “${aulaToDelete.titulo}” e o vídeo serão excluídos permanentemente.` : ""}
        confirmText="Excluir aula"
        isConfirming={busy}
        onClose={() => setAulaToDelete(null)}
        onConfirm={() => void deleteAula()}
      />
    </section>
  );
}
