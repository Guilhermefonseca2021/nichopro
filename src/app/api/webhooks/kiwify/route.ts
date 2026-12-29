import { NextResponse, type NextRequest } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  isValidKiwifySignature,
  processKiwifyWebhook,
  type KiwifyStore,
  type ProfileAccessUpdate,
} from "@/lib/kiwify/webhook";
import { createEntitlementStore } from "@/lib/kiwify/entitlement-server";

/**
 * Webhook da Kiwify: liberação 100% automática, sem fluxo manual.
 * Compra aprovada → entitlement gravado → conta criada com a senha
 * fixa inicial de BUYER_FIXED_PASSWORD (se não existir) → perfil
 * liberado. O e-mail de acesso é da KIWIFY (link + login + senha
 * fixa inicial); nem Resend nem Supabase enviam e-mail.
 *
 * Configurar na Kiwify (Apps > Webhooks):
 *   URL:   https://nichopro.com.br/api/webhooks/kiwify
 *   Token: mesmo valor de KIWIFY_WEBHOOK_TOKEN no servidor (Vercel).
 * Eventos: order_approved, subscription_renewed, subscription_late,
 * subscription_canceled, order_refunded, chargeback.
 */

function createSupabaseStore(client: SupabaseClient): KiwifyStore {
  const entitlements = createEntitlementStore(client);
  return {
    recordEntitlement: entitlements.recordEntitlement,
    findEntitlementsByEmail: entitlements.findEntitlementsByEmail,
    async claimEvent(eventKey, orderId, eventType) {
      const { error } = await client.from("kiwify_webhook_events").insert({
        event_key: eventKey,
        order_id: orderId,
        event_type: eventType,
        status: "processing",
      });
      if (!error) return "claimed";
      if (error.code !== "23505") throw new Error(error.message);

      // Já existe: duplicado, exceto se a tentativa anterior falhou.
      const { data, error: readError } = await client
        .from("kiwify_webhook_events")
        .select("status")
        .eq("event_key", eventKey)
        .maybeSingle();
      if (readError) throw new Error(readError.message);
      if (data?.status !== "failed") return "duplicate";

      const { error: retryError } = await client
        .from("kiwify_webhook_events")
        .update({ status: "processing", processed_at: null })
        .eq("event_key", eventKey)
        .eq("status", "failed");
      if (retryError) throw new Error(retryError.message);
      return "claimed";
    },

    async completeEvent(eventKey) {
      const { error } = await client
        .from("kiwify_webhook_events")
        .update({ status: "processed", processed_at: new Date().toISOString() })
        .eq("event_key", eventKey);
      if (error) throw new Error(error.message);
    },

    async failEvent(eventKey) {
      const { error } = await client
        .from("kiwify_webhook_events")
        .update({ status: "failed", processed_at: new Date().toISOString() })
        .eq("event_key", eventKey);
      if (error) throw new Error(error.message);
    },

    async findUserIdByEmail(email) {
      for (let page = 1; ; page += 1) {
        const { data, error } = await client.auth.admin.listUsers({
          page,
          perPage: 1000,
        });
        if (error) throw new Error(error.message);
        const found = data.users.find(
          (user) => user.email?.toLowerCase() === email,
        );
        if (found) return found.id;
        if (data.users.length < 1000) return null;
      }
    },

    async createConfirmedUser(email, fullName, password) {
      // Conta já confirmada com a senha fixa inicial (env), sem e-mail
      // do Supabase. Senha nunca logada.
      const { data, error } = await client.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName, must_change_password: true },
      });
      if (error || !data.user) {
        throw new Error(error?.message ?? "Não foi possível criar a conta do comprador.");
      }
      return data.user.id;
    },

    async updateProfileAccess(userId, update: ProfileAccessUpdate) {
      const { error } = await client.from("profiles").upsert(
        {
          id: userId,
          ...(update.fullName ? { full_name: update.fullName } : {}),
          // Sem "role": conta nova nasce 'user' pelo padrão da tabela e
          // um admin que compre com o próprio e-mail não é rebaixado.
          access_status: update.accessStatus,
          payment_status: update.paymentStatus,
          access_until: update.accessUntil,
          kiwify_subscription_id: update.kiwifySubscriptionId,
          kiwify_customer_email: update.kiwifyCustomerEmail,
          plan: update.plan,
          kiwify_product_id: update.kiwifyProductId,
          kiwify_product_name: update.kiwifyProductName,
          // Aceite automático só em compra paga; nos demais eventos os
          // campos vêm null e o aceite já gravado é preservado abaixo.
          ...(update.termsAcceptedAt
            ? {
                terms_accepted_at: update.termsAcceptedAt,
                terms_version: update.termsVersion,
              }
            : {}),
        },
        { onConflict: "id" },
      );
      if (error) throw new Error(error.message);
    },

  };
}

/**
 * Produtos aceitos: KIWIFY_PRODUCT_ID (pode listar vários separados por
 * vírgula), KIWIFY_PRODUCT_ID_MENSAL, KIWIFY_PRODUCT_ID_ANUAL e
 * KIWIFY_TEST_PRODUCT_ID (produto de teste de poucos centavos).
 * Sem nenhum configurado, aceita qualquer produto (comportamento atual).
 */
function productConfigFromEnv() {
  const planByProductId: Record<string, string> = {};
  const ids = new Set<string>();
  for (const id of (process.env.KIWIFY_PRODUCT_ID ?? "").split(",")) {
    if (id.trim()) ids.add(id.trim());
  }
  const mensal = process.env.KIWIFY_PRODUCT_ID_MENSAL?.trim();
  const anual = process.env.KIWIFY_PRODUCT_ID_ANUAL?.trim();
  const teste = process.env.KIWIFY_TEST_PRODUCT_ID?.trim();
  if (mensal) {
    ids.add(mensal);
    planByProductId[mensal] = "mensal";
  }
  if (anual) {
    ids.add(anual);
    planByProductId[anual] = "anual";
  }
  if (teste) {
    ids.add(teste);
    planByProductId[teste] = "mensal";
  }
  return { expectedProductIds: [...ids], planByProductId };
}

export async function POST(request: NextRequest) {
  const token = process.env.KIWIFY_WEBHOOK_TOKEN;
  if (!token) {
    return NextResponse.json(
      { error: "Configure KIWIFY_WEBHOOK_TOKEN no ambiente do servidor." },
      { status: 503 },
    );
  }

  const client = getSupabaseAdminClient();
  if (!client) {
    return NextResponse.json(
      { error: "Configure SUPABASE_SECRET_KEY no ambiente do servidor." },
      { status: 503 },
    );
  }

  // Corpo cru antes do parse: a assinatura HMAC-SHA1 é sobre os bytes exatos.
  const rawBody = await request.text();
  const signature = request.nextUrl.searchParams.get("signature");
  if (!isValidKiwifySignature(rawBody, signature, token)) {
    return NextResponse.json({ error: "Assinatura inválida." }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Corpo inválido." }, { status: 400 });
  }

  try {
    const result = await processKiwifyWebhook(
      payload,
      createSupabaseStore(client),
      {
        ...productConfigFromEnv(),
        buyerFixedPassword: process.env.BUYER_FIXED_PASSWORD ?? null,
      },
    );
    return NextResponse.json({ ok: true, ...result });
  } catch {
    // 500 faz a Kiwify reenviar; o evento fica "failed" e pode ser
    // reprocessado no reenvio, sem duplicar conta nem acesso.
    return NextResponse.json(
      { error: "Não foi possível processar o evento." },
      { status: 500 },
    );
  }
}
