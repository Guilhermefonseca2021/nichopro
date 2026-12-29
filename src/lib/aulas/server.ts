import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  canManageAulas,
  canSeeTutorial,
  type AulaProfile,
} from "@/lib/aulas/aulas";

export type AulasContext = {
  client: SupabaseClient;
  userId: string;
  profile: AulaProfile;
};

function error(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

/**
 * Autenticação das APIs de aulas: Bearer da sessão + perfil no banco.
 * mode "ver" = cliente aprovado ou admin; "admin" = só admin.
 * A proteção é server-side: esconder o menu não basta.
 */
export async function requireAulasAccess(
  request: NextRequest,
  mode: "ver" | "admin",
): Promise<AulasContext | NextResponse> {
  const client = getSupabaseAdminClient();
  if (!client) return error("Configure SUPABASE_SECRET_KEY no servidor.", 503);
  const token = request.headers
    .get("authorization")
    ?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return error("Sessão não encontrada.", 401);
  const { data, error: authError } = await client.auth.getUser(token);
  if (authError || !data.user) return error("Sessão inválida ou expirada.", 401);
  const { data: profile, error: profileError } = await client
    .from("profiles")
    .select("role, access_status, access_until")
    .eq("id", data.user.id)
    .maybeSingle();
  if (profileError || !profile) {
    return error("Não foi possível verificar as permissões da conta.", 500);
  }
  const allowed =
    mode === "admin" ? canManageAulas(profile) : canSeeTutorial(profile);
  if (!allowed) {
    return error(
      mode === "admin"
        ? "Acesso restrito a administradores."
        : "Acesso ainda não liberado para esta conta.",
      403,
    );
  }
  return { client, userId: data.user.id, profile };
}

export function isErrorResponse(
  value: AulasContext | NextResponse,
): value is NextResponse {
  return value instanceof NextResponse;
}
