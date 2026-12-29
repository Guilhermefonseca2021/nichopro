import { NextResponse, type NextRequest } from "next/server";
import {
  AULAS_BUCKET,
  AULAS_PAGE_LIMIT,
  AULA_SIGNED_URL_TTL_SECONDS,
  isAulaStoragePath,
  sanitizeAulaInput,
  visibleAulas,
  type Aula,
} from "@/lib/aulas/aulas";
import { isErrorResponse, requireAulasAccess } from "@/lib/aulas/server";

/**
 * Aulas do Tutorial.
 * GET: lista (cliente: só publicadas) com signed URLs direto do
 * Storage — o vídeo nunca passa por este servidor.
 * POST/PATCH/DELETE: só admin (metadados; o arquivo já subiu direto
 * pro Storage pela signed upload URL de /api/aulas/upload-url).
 */

export async function GET(request: NextRequest) {
  const context = await requireAulasAccess(request, "ver");
  if (isErrorResponse(context)) return context;
  const isAdmin = context.profile.role === "admin";
  const wantAll = request.nextUrl.searchParams.get("all") === "1" && isAdmin;

  let query = context.client
    .from("aulas")
    .select("id, titulo, descricao, storage_path, poster_path, ordem, publicado, created_at")
    .order("ordem", { ascending: true })
    .order("created_at", { ascending: true })
    .limit(AULAS_PAGE_LIMIT);
  if (!wantAll) query = query.eq("publicado", true);
  const { data, error } = await query;
  if (error) {
    return NextResponse.json(
      { error: "Não foi possível carregar as aulas. A migration das aulas já rodou?" },
      { status: 500 },
    );
  }

  const aulas = visibleAulas((data ?? []) as Aula[], wantAll);
  const paths = aulas.flatMap((aula) =>
    aula.poster_path ? [aula.storage_path, aula.poster_path] : [aula.storage_path],
  );
  const signed = new Map<string, string>();
  if (paths.length) {
    const { data: urls } = await context.client.storage
      .from(AULAS_BUCKET)
      .createSignedUrls(paths, AULA_SIGNED_URL_TTL_SECONDS);
    for (const item of urls ?? []) {
      if (item.path && item.signedUrl) signed.set(item.path, item.signedUrl);
    }
  }

  return NextResponse.json(
    {
      aulas: aulas.map((aula) => ({
        ...aula,
        videoUrl: signed.get(aula.storage_path) ?? null,
        posterUrl: aula.poster_path ? (signed.get(aula.poster_path) ?? null) : null,
      })),
    },
    // Cache curto no navegador: abrir a aba de novo não bate no server.
    { headers: { "Cache-Control": "private, max-age=300" } },
  );
}

export async function POST(request: NextRequest) {
  const context = await requireAulasAccess(request, "admin");
  if (isErrorResponse(context)) return context;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const clean = sanitizeAulaInput(body);
  if ("error" in clean) return NextResponse.json({ error: clean.error }, { status: 400 });
  if (!isAulaStoragePath(body.storagePath) || !body.storagePath.startsWith("videos/")) {
    return NextResponse.json({ error: "Vídeo inválido: suba o arquivo antes de salvar." }, { status: 400 });
  }
  const posterPath =
    body.posterPath == null
      ? null
      : isAulaStoragePath(body.posterPath) && body.posterPath.startsWith("posters/")
        ? body.posterPath
        : undefined;
  if (posterPath === undefined) {
    return NextResponse.json({ error: "Poster inválido." }, { status: 400 });
  }
  const { data, error } = await context.client
    .from("aulas")
    .insert({
      titulo: clean.titulo,
      descricao: clean.descricao,
      ordem: clean.ordem,
      publicado: clean.publicado,
      storage_path: body.storagePath,
      poster_path: posterPath,
      created_by: context.userId,
    })
    .select("id, titulo, descricao, storage_path, poster_path, ordem, publicado, created_at")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ aula: data }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const context = await requireAulasAccess(request, "admin");
  if (isErrorResponse(context)) return context;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const id = typeof body.id === "string" ? body.id : "";
  if (!id) return NextResponse.json({ error: "Aula inválida." }, { status: 400 });
  const clean = sanitizeAulaInput(body);
  if ("error" in clean) return NextResponse.json({ error: clean.error }, { status: 400 });
  const { error } = await context.client
    .from("aulas")
    .update({
      titulo: clean.titulo,
      descricao: clean.descricao,
      ordem: clean.ordem,
      publicado: clean.publicado,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const context = await requireAulasAccess(request, "admin");
  if (isErrorResponse(context)) return context;
  const id = request.nextUrl.searchParams.get("id") ?? "";
  if (!id) return NextResponse.json({ error: "Aula inválida." }, { status: 400 });
  const { data: aula } = await context.client
    .from("aulas")
    .select("storage_path, poster_path")
    .eq("id", id)
    .maybeSingle();
  const { error } = await context.client.from("aulas").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const paths = [aula?.storage_path, aula?.poster_path].filter(
    (path): path is string => Boolean(path),
  );
  if (paths.length) {
    await context.client.storage.from(AULAS_BUCKET).remove(paths);
  }
  return NextResponse.json({ ok: true });
}
