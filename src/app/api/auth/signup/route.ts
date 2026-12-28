import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

/**
 * Cria a conta pelo servidor já confirmada — sem disparo de e-mail,
 * sem rate limit de e-mail do Supabase.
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
    email: email.trim().toLowerCase(),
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
  return NextResponse.json({ ok: true, userId: data.user.id });
}
