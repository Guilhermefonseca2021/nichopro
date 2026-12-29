import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { reconcileEntitlementForUser } from "@/lib/kiwify/entitlements";
import { createEntitlementStore } from "@/lib/kiwify/entitlement-server";

/**
 * Reconciliação compra↔conta no primeiro acesso ao dashboard.
 *
 * Cobre a conta criada ANTES do direito existir (comprou, criou conta,
 * só depois o webhook/backfill gravou o entitlement — ou o contrário):
 * se o e-mail da sessão tem compra vigente em kiwify_entitlements, o
 * perfil é liberado (aprovado+pago+plano) sem aprovação manual.
 *
 * Segurança: o e-mail vem da sessão validada no servidor, nunca do
 * corpo da requisição. Sem compra vigente, não mexe em nada.
 */
export async function POST(request: NextRequest) {
  const client = getSupabaseAdminClient();
  if (!client) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  const authorization = request.headers.get("authorization") ?? "";
  const token = authorization.replace(/^Bearer\s+/i, "").trim();
  if (!token) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const {
    data: { user },
    error,
  } = await client.auth.getUser(token);
  if (error || !user?.email) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    const result = await reconcileEntitlementForUser(
      user.id,
      user.email,
      createEntitlementStore(client),
    );
    return NextResponse.json({ ok: true, ...result });
  } catch {
    // Tabela ainda não migrada etc.: o dashboard segue o fluxo normal
    // de aguardando aprovação e tenta de novo na próxima entrada.
    return NextResponse.json({ ok: false, granted: false, plan: null });
  }
}
