import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { termsAcceptance } from "@/lib/legal";
import { normalizeEmail, reconcileEntitlementForUser } from "@/lib/kiwify/entitlements";
import { createEntitlementStore } from "@/lib/kiwify/entitlement-server";

/**
 * Cria a conta pelo servidor já confirmada — sem disparo de e-mail,
 * sem rate limit de e-mail do Supabase. O aceite dos Termos é registrado
 * automaticamente (data/hora + versão), sem etapa manual. O único e-mail
 * de acesso pós-compra é o da Kiwify (link + senha fixa inicial).
 *
 * Quem JÁ comprou (direito gravado em kiwify_entitlements pelo webhook
 * ou pelo backfill) e cria conta com o mesmo e-mail é liberado na hora:
 * aprovado+pago+plano, sem aprovação manual. O cliente nunca manda flag
 * de pago — a consulta é server-side, pelo e-mail da conta criada.
 */
export async function POST(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !secret) return NextResponse.json({ error: "not_configured" }, { status: 503 });

  const { email, password, name } = (await request.json().catch(() => ({}))) as {
    email?: string; password?: string; name?: string;
  };
  if (!email || !password || password.length < 8) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const admin = createClient(url, secret, { auth: { persistSession: false } });
  const { data, error } = await admin.auth.admin.createUser({
    email: normalizeEmail(email),
    password,
    email_confirm: true,
    user_metadata: { full_name: name?.trim() ?? "" },
  });
  if (error) {
    const exists = /already|registered|exists/i.test(error.message);
    return NextResponse.json(
      { error: exists ? "exists" : error.message },
      { status: exists ? 409 : 500 },
    );
  }
  // Aceite automático dos Termos. Best-effort de propósito: se a migration
  // ainda não rodou, a conta não pode quebrar por causa do registro — mas
  // a ordem certa é rodar a migration antes do deploy (ver relatório).
  const acceptance = termsAcceptance();
  const { error: termsError } = await admin.from("profiles").upsert(
    {
      id: data.user.id,
      ...(name?.trim() ? { full_name: name.trim() } : {}),
      terms_accepted_at: acceptance.termsAcceptedAt,
      terms_version: acceptance.termsVersion,
    },
    { onConflict: "id" },
  );
  if (termsError) {
    console.error("Falha ao registrar aceite dos termos:", termsError.message);
  }

  // Compra anterior com o mesmo e-mail? Libera já no cadastro.
  // Best-effort: se a tabela ainda não existe (migration pendente), a
  // conta nasce normal e a reconciliação do dashboard libera depois.
  let accessGranted = false;
  try {
    const result = await reconcileEntitlementForUser(
      data.user.id,
      normalizeEmail(email),
      createEntitlementStore(admin),
    );
    accessGranted = result.granted;
  } catch (entitlementError) {
    console.error(
      "Falha ao reconciliar compra anterior no cadastro:",
      entitlementError instanceof Error ? entitlementError.message : entitlementError,
    );
  }

  return NextResponse.json({ ok: true, userId: data.user.id, accessGranted });
}
