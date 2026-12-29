import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  normalizeEmail,
  type EntitlementProfileUpdate,
  type EntitlementRecord,
  type EntitlementStatus,
  type EntitlementStore,
} from "@/lib/kiwify/entitlements";

/**
 * Implementação Supabase (service_role) dos direitos de compra.
 * A tabela kiwify_entitlements tem RLS fechada: só o servidor lê/escreve.
 * Quem grava: webhook assinado da Kiwify ou SQL de backfill do dono.
 * Nenhuma rota aceita flag de "pago" vinda do cliente.
 */

type EntitlementRow = {
  email: string;
  product_key: string;
  product_id: string | null;
  product_name: string | null;
  plan: string | null;
  order_id: string | null;
  subscription_id: string | null;
  status: EntitlementStatus;
  access_until: string | null;
  source: "webhook" | "backfill";
  last_event_type: string;
  payload: Record<string, unknown> | null;
};

function rowToRecord(row: EntitlementRow): EntitlementRecord {
  return {
    email: row.email,
    productKey: row.product_key,
    productId: row.product_id,
    productName: row.product_name,
    plan: row.plan,
    orderId: row.order_id,
    subscriptionId: row.subscription_id,
    status: row.status,
    accessUntil: row.access_until,
    source: row.source,
    lastEventType: row.last_event_type,
    payload: row.payload ?? {},
  };
}

export function createEntitlementStore(
  client: SupabaseClient,
): EntitlementStore {
  return {
    async recordEntitlement(record) {
      const { error } = await client.from("kiwify_entitlements").upsert(
        {
          email: normalizeEmail(record.email),
          product_key: record.productKey,
          product_id: record.productId,
          product_name: record.productName,
          plan: record.plan,
          order_id: record.orderId,
          subscription_id: record.subscriptionId,
          status: record.status,
          access_until: record.accessUntil,
          source: record.source,
          last_event_type: record.lastEventType,
          payload: record.payload,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "email,product_key" },
      );
      if (error) throw new Error(error.message);
    },

    async findEntitlementsByEmail(email) {
      const { data, error } = await client
        .from("kiwify_entitlements")
        .select(
          "email, product_key, product_id, product_name, plan, order_id, subscription_id, status, access_until, source, last_event_type, payload",
        )
        .eq("email", normalizeEmail(email));
      if (error) throw new Error(error.message);
      return ((data ?? []) as EntitlementRow[]).map(rowToRecord);
    },

    async applyEntitlementToProfile(
      userId: string,
      update: EntitlementProfileUpdate,
    ) {
      const { error } = await client.from("profiles").upsert(
        {
          id: userId,
          // Sem "role": admin que já comprou não é rebaixado.
          access_status: update.accessStatus,
          payment_status: update.paymentStatus,
          access_until: update.accessUntil,
          kiwify_subscription_id: update.kiwifySubscriptionId,
          kiwify_customer_email: update.kiwifyCustomerEmail,
          plan: update.plan,
          kiwify_product_id: update.kiwifyProductId,
          kiwify_product_name: update.kiwifyProductName,
          terms_accepted_at: update.termsAcceptedAt,
          terms_version: update.termsVersion,
        },
        { onConflict: "id" },
      );
      if (error) throw new Error(error.message);
    },
  };
}
