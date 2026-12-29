/**
 * Provisiona contas dos compradores antigos (backfill) que ainda não têm
 * conta: cria já confirmada/liberada com a SENHA FIXA inicial
 * (BUYER_FIXED_PASSWORD, a mesma do e-mail da Kiwify). Nenhum e-mail é
 * enviado por este script — o acesso é comunicado pela Kiwify/suporte.
 *
 * Uso (na sua máquina, com as envs do projeto):
 *   node scripts/provision-backfill-buyers.mjs          # dry-run (só lista)
 *   node scripts/provision-backfill-buyers.mjs --apply  # cria as contas
 *
 * Envs: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY,
 *       BUYER_FIXED_PASSWORD (obrigatória no --apply).
 * Rode DEPOIS do SQL de backfill (nichopro-backfill-compradores.sql).
 * Quem já tem conta é pulado (a reconciliação do dashboard libera).
 */
import { createClient } from "@supabase/supabase-js";

const apply = process.argv.includes("--apply");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret =
  process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
const fixedPassword = process.env.BUYER_FIXED_PASSWORD?.trim();
if (!url || !secret) {
  console.error("Configure NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SECRET_KEY.");
  process.exit(1);
}
if (apply && !fixedPassword) {
  console.error("Configure BUYER_FIXED_PASSWORD (senha fixa inicial do comprador).");
  process.exit(1);
}
const supabase = createClient(url, secret, { auth: { persistSession: false } });

const { data: entitlements, error } = await supabase
  .from("kiwify_entitlements")
  .select("email, plan, product_id, product_name, access_until, status")
  .eq("status", "approved");
if (error) {
  console.error("Erro lendo kiwify_entitlements:", error.message);
  process.exit(1);
}

const now = Date.now();
const active = (entitlements ?? []).filter(
  (item) => !item.access_until || new Date(item.access_until).getTime() > now,
);

const existing = new Set();
for (let page = 1; ; page += 1) {
  const { data, error: listError } = await supabase.auth.admin.listUsers({
    page,
    perPage: 1000,
  });
  if (listError) throw new Error(listError.message);
  for (const user of data.users) {
    if (user.email) existing.add(user.email.toLowerCase());
  }
  if (data.users.length < 1000) break;
}

const pending = active.filter((item) => !existing.has(item.email));
console.log(`${active.length} direitos vigentes; ${pending.length} sem conta.`);
for (const item of pending) console.log(` - ${item.email} (${item.plan ?? "plano?"})`);
if (!apply) {
  console.log("Dry-run: nada criado. Rode com --apply para provisionar.");
  process.exit(0);
}

for (const item of pending) {
  const { data, error: createError } = await supabase.auth.admin.createUser({
    email: item.email,
    password: fixedPassword,
    email_confirm: true,
    user_metadata: { must_change_password: true },
  });
  if (createError || !data.user) {
    console.error(`Falha criando ${item.email}:`, createError?.message);
    continue;
  }
  const { error: profileError } = await supabase.from("profiles").upsert(
    {
      id: data.user.id,
      access_status: "approved",
      payment_status: "paid",
      access_until: item.access_until,
      kiwify_customer_email: item.email,
      plan: item.plan,
      kiwify_product_id: item.product_id,
      kiwify_product_name: item.product_name,
    },
    { onConflict: "id" },
  );
  if (profileError) {
    console.error(`Falha no perfil de ${item.email}:`, profileError.message);
    continue;
  }
  console.log(`${item.email}: conta criada com a senha fixa inicial.`);
}
