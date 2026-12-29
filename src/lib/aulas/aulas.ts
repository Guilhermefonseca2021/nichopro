/**
 * Aulas do Tutorial: regras puras (testáveis sem banco/rede).
 *
 * Estratégia anti-requisição: o arquivo sobe DIRETO do navegador do
 * admin para o Supabase Storage (signed upload URL); nosso servidor só
 * autoriza (admin), assina a URL e grava metadados. A reprodução usa
 * signed URL direto do Storage/CDN com range requests do player
 * nativo — nenhum byte de vídeo passa pelo Next/Vercel.
 */

export const AULAS_BUCKET = "aulas";
/** Limite declarado do upload (bucket criado com o mesmo teto). */
export const MAX_AULA_BYTES = 200 * 1024 * 1024; // 200 MB
export const MAX_POSTER_BYTES = 5 * 1024 * 1024; // 5 MB
export const AULA_VIDEO_TYPES = ["video/mp4", "video/webm"] as const;
export const AULA_POSTER_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
/** Signed URLs de leitura: TTL generoso para o navegador cachear. */
export const AULA_SIGNED_URL_TTL_SECONDS = 6 * 60 * 60; // 6h
export const AULAS_PAGE_LIMIT = 100;

export type Aula = {
  id: string;
  titulo: string;
  descricao: string;
  storage_path: string;
  poster_path: string | null;
  ordem: number;
  publicado: boolean;
  created_at: string;
};

export type AulaComUrls = Aula & {
  videoUrl: string | null;
  posterUrl: string | null;
};

export type AulaProfile = {
  role: string;
  access_status: string;
  access_until?: string | null;
};

/** Tutorial: cliente aprovado (e admin). Mesma regra das outras abas. */
export function canSeeTutorial(
  profile: AulaProfile | null,
  now: Date = new Date(),
): boolean {
  if (!profile) return false;
  if (profile.role === "admin") return true;
  if (profile.access_status !== "approved") return false;
  if (profile.access_until && new Date(profile.access_until).getTime() <= now.getTime()) {
    return false;
  }
  return true;
}

/** Subir aulas: somente admin. */
export function canManageAulas(profile: AulaProfile | null): boolean {
  return profile?.role === "admin";
}

/** Cliente só enxerga publicadas, na ordem; admin vê tudo. */
export function visibleAulas<T extends Pick<Aula, "publicado" | "ordem" | "created_at">>(
  aulas: T[],
  isAdmin: boolean,
): T[] {
  return aulas
    .filter((aula) => isAdmin || aula.publicado)
    .sort((a, b) => a.ordem - b.ordem || a.created_at.localeCompare(b.created_at));
}

export function validateAulaUpload(input: {
  kind: "video" | "poster";
  fileName: string;
  contentType: string;
  size: number;
}): { ok: true; extension: string } | { ok: false; error: string } {
  const types: readonly string[] =
    input.kind === "video" ? AULA_VIDEO_TYPES : AULA_POSTER_TYPES;
  if (!types.includes(input.contentType)) {
    return {
      ok: false,
      error:
        input.kind === "video"
          ? "Envie um vídeo MP4 ou WebM."
          : "Poster deve ser JPEG, PNG ou WebP.",
    };
  }
  const limit = input.kind === "video" ? MAX_AULA_BYTES : MAX_POSTER_BYTES;
  if (!Number.isFinite(input.size) || input.size <= 0 || input.size > limit) {
    return {
      ok: false,
      error: `Arquivo acima do limite de ${Math.round(limit / 1024 / 1024)} MB.`,
    };
  }
  const extension =
    input.contentType === "video/mp4"
      ? "mp4"
      : input.contentType === "video/webm"
        ? "webm"
        : input.contentType === "image/png"
          ? "png"
          : input.contentType === "image/webp"
            ? "webp"
            : "jpg";
  return { ok: true, extension };
}

/** Caminho no bucket: uuid + extensão, sem nome original do usuário. */
export function aulaStoragePath(
  kind: "video" | "poster",
  extension: string,
  uuid: string,
): string {
  return `${kind === "video" ? "videos" : "posters"}/${uuid}.${extension}`;
}

export function isAulaStoragePath(path: unknown): path is string {
  return (
    typeof path === "string" &&
    /^(videos|posters)\/[0-9a-f-]{36}\.(mp4|webm|jpg|png|webp)$/.test(path)
  );
}

export function sanitizeAulaInput(input: {
  titulo?: unknown;
  descricao?: unknown;
  ordem?: unknown;
  publicado?: unknown;
}): { titulo: string; descricao: string; ordem: number; publicado: boolean } | { error: string } {
  const titulo = typeof input.titulo === "string" ? input.titulo.trim() : "";
  if (titulo.length < 2 || titulo.length > 160) {
    return { error: "O título deve ter entre 2 e 160 caracteres." };
  }
  const descricao =
    typeof input.descricao === "string" ? input.descricao.trim().slice(0, 2000) : "";
  const ordem =
    typeof input.ordem === "number" && Number.isFinite(input.ordem)
      ? Math.trunc(input.ordem)
      : 0;
  return { titulo, descricao, ordem, publicado: input.publicado === true };
}
