import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

/**
 * Confirma o e-mail da conta recém-criada pelo servidor, para o usuário
 * cair direto no dashboard (aguardando aprovação) sem depender de e-mail.
 */
export async function POST(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !secret) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }
  const { userId } = (await request.json().catch(() => ({}))) as { userId?: string };
  if (!userId) return NextResponse.json({ error: "missing_user" }, { status: 400 });

  const admin = createClient(url, secret, { auth: { persistSession: false } });
  const { data: existing } = await admin.auth.admin.getUserById(userId);
  if (!existing?.user) return NextResponse.json({ error: "not_found" }, { status: 404 });
  // Só confirma contas recém-criadas (últimos 10 minutos).
  const created = new Date(existing.user.created_at).getTime();
  if (Date.now() - created > 10 * 60 * 1000) {
    return NextResponse.json({ error: "too_old" }, { status: 403 });
  }
  const { error } = await admin.auth.admin.updateUserById(userId, { email_confirm: true });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
