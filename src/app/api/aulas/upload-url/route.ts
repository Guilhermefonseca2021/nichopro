import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import {
  AULAS_BUCKET,
  aulaStoragePath,
  validateAulaUpload,
} from "@/lib/aulas/aulas";
import { isErrorResponse, requireAulasAccess } from "@/lib/aulas/server";

/**
 * Assina o upload direto navegador → Supabase Storage (só admin).
 * O arquivo NÃO passa pelo Next/Vercel: aqui só sai a URL assinada.
 */
export async function POST(request: NextRequest) {
  const context = await requireAulasAccess(request, "admin");
  if (isErrorResponse(context)) return context;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const kind = body.kind === "poster" ? "poster" : "video";
  const validation = validateAulaUpload({
    kind,
    fileName: typeof body.fileName === "string" ? body.fileName : "",
    contentType: typeof body.contentType === "string" ? body.contentType : "",
    size: typeof body.size === "number" ? body.size : 0,
  });
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }
  const path = aulaStoragePath(kind, validation.extension, randomUUID());
  const { data, error } = await context.client.storage
    .from(AULAS_BUCKET)
    .createSignedUploadUrl(path);
  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Não foi possível assinar o upload. O bucket 'aulas' já foi criado?" },
      { status: 500 },
    );
  }
  return NextResponse.json({ path, signedUrl: data.signedUrl, token: data.token });
}
