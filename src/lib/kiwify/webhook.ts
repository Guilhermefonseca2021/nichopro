import { createHmac, timingSafeEqual } from "node:crypto";
import { termsAcceptance } from "@/lib/legal";
import {
  entitlementStatusForEvent,
  normalizeEmail,
  pickActiveEntitlement,
  profileUpdateFromEntitlement,
  type EntitlementRecord,
} from "@/lib/kiwify/entitlements";

/**
 * Liberação automática de acesso a partir dos webhooks da Kiwify.
 *
 * O núcleo fica separado do Supabase (interface KiwifyStore) para ser
 * testável sem banco. A rota em src/app/api/webhooks/kiwify/route.ts
 * injeta a implementação real.
 *
 * Regras:
 * - order_approved / subscription_renewed: libera até access_until.
 *   Decisão final (29/12/2026): e-mail pela KIWIFY com link, SEM
 *   senha randômica, SEM Resend, SEM e-mail do Supabase. Conta nova
 *   nasce com a senha fixa inicial de BUYER_FIXED_PASSWORD (env do
 *   servidor, nunca no código); o comprador troca dentro da
 *   plataforma. Sem a env: entitlement grava, conta NÃO nasce com
 *   senha inventada — ele cria a conta com o mesmo e-mail e libera.
 *   Conta existente: senha NÃO é resetada.
 * - subscription_canceled: mantém o acesso até o fim do período pago.
 * - subscription_late: não estende; vale só o período já pago.
 * - order_refunded / chargeback: remove o acesso na hora.
 * - pix_created / billet_created e demais eventos: ignorados.
 *   Gerar cobrança não é pagamento.
 * - Idempotência: evento (order+tipo) em kiwify_webhook_events e
 *   entitlement por e-mail+produto. Reenvio não duplica nada.
 * - Aceite dos Termos registrado automaticamente na compra paga
 *   (terms_accepted_at + terms_version), sem etapa manual.
 * - O direito de compra (kiwify_entitlements) é gravado PRIMEIRO, por
 *   e-mail, exista conta ou não: é a fonte da verdade de quem comprou.
 *   Quem criar conta depois com o mesmo e-mail é liberado no cadastro
 *   ou na reconciliação do dashboard, sem aprovação manual.
 */

export const KIWIFY_HANDLED_EVENTS = [
  "order_approved",
  "subscription_renewed",
  "subscription_late",
  "subscription_canceled",
  "order_refunded",
  "chargeback",
] as const;

export type KiwifyEventType = (typeof KIWIFY_HANDLED_EVENTS)[number];

export type ProfileAccessUpdate = {
  fullName?: string;
  accessStatus: "approved" | "rejected";
  paymentStatus: "paid" | "pending";
  accessUntil: string | null;
  kiwifySubscriptionId: string | null;
  kiwifyCustomerEmail: string;
  /** Plano inferido do produto ("mensal" | "anual" | nome do produto). */
  plan: string | null;
  kiwifyProductId: string | null;
  kiwifyProductName: string | null;
  /** Preenchido só em compra paga; null = não mexer no aceite gravado. */
  termsAcceptedAt: string | null;
  termsVersion: string | null;
};

export interface KiwifyStore {
  /** Reserva o evento; "duplicate" se order_id+evento já foi processado. */
  claimEvent(eventKey: string, orderId: string | null, eventType: string): Promise<"claimed" | "duplicate">;
  completeEvent(eventKey: string): Promise<void>;
  failEvent(eventKey: string): Promise<void>;
  findUserIdByEmail(email: string): Promise<string | null>;
  /** Cria a conta server-side já confirmada, sem disparo de e-mail do Supabase. */
  createConfirmedUser(email: string, fullName: string, password: string): Promise<string>;
  updateProfileAccess(userId: string, update: ProfileAccessUpdate): Promise<void>;
  /** Grava o direito de compra por e-mail ANTES de mexer em conta/perfil. */
  recordEntitlement(record: EntitlementRecord): Promise<void>;
  /** Direitos já gravados daquele e-mail (para não revogar quem tem outro produto ativo). */
  findEntitlementsByEmail(email: string): Promise<EntitlementRecord[]>;
}

export type KiwifyWebhookResult =
  | {
      status: "processed";
      eventType: string;
      createdAccount: boolean;
      /** true = compra paga sem conta e sem BUYER_FIXED_PASSWORD: conta pendente de criação pelo comprador. */
      accountPending: boolean;
    }
  | { status: "duplicate"; eventType: string }
  | { status: "ignored"; eventType: string; reason: string };

/** HMAC-SHA1 do corpo cru, chave = token do webhook (query `signature`). */
export function isValidKiwifySignature(
  rawBody: string,
  signature: string | null,
  token: string,
): boolean {
  if (!signature || !token) return false;
  const expected = createHmac("sha1", token).update(rawBody, "utf8").digest("hex");
  const received = signature.trim().toLowerCase();
  if (received.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(received), Buffer.from(expected));
}

type JsonRecord = Record<string, unknown>;

function asRecord(value: unknown): JsonRecord {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as JsonRecord)
    : {};
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

/** access_until pode vir ISO ou "YYYY-MM-DD HH:mm" (horário de Brasília). */
export function parseAccessUntil(value: unknown): string | null {
  const raw = asString(value);
  if (!raw) return null;
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/.test(raw)
    ? `${raw.replace(" ", "T")}-03:00`
    : raw;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export type ParsedKiwifyEvent = {
  eventType: string;
  orderId: string | null;
  subscriptionId: string | null;
  productId: string | null;
  productName: string | null;
  email: string | null;
  fullName: string;
  accessUntil: string | null;
  hasAccess: boolean | null;
};

export function parseKiwifyPayload(payload: unknown): ParsedKiwifyEvent {
  const root = asRecord(payload);
  const customer = asRecord(root.Customer ?? root.customer);
  const subscription = asRecord(root.Subscription ?? root.subscription);
  const customerAccess = asRecord(subscription.customer_access);
  const product = asRecord(root.Product ?? root.product);
  const plan = asRecord(subscription.plan);

  return {
    eventType: asString(root.webhook_event_type) ?? "",
    orderId: asString(root.order_id),
    subscriptionId:
      asString(subscription.id) ?? asString(root.subscription_id),
    productId:
      asString(product.product_id) ??
      asString(product.id) ??
      asString(root.product_id),
    productName:
      asString(product.product_name) ??
      asString(product.name) ??
      asString(plan.name),
    email: asString(customer.email) ? normalizeEmail(asString(customer.email)!) : null,
    fullName: asString(customer.full_name) ?? "",
    accessUntil: parseAccessUntil(customerAccess.access_until),
    hasAccess:
      typeof customerAccess.has_access === "boolean"
        ? customerAccess.has_access
        : null,
  };
}

/**
 * Plano gravado no perfil: mapa produto→plano configurado no servidor
 * (KIWIFY_PRODUCT_ID_MENSAL/ANUAL) tem prioridade; senão infere do nome
 * do produto; senão guarda o nome cru para não perder a informação.
 */
export function inferPlan(
  event: Pick<ParsedKiwifyEvent, "productId" | "productName">,
  planByProductId: Record<string, string> = {},
): string | null {
  if (event.productId && planByProductId[event.productId]) {
    return planByProductId[event.productId];
  }
  const name = (event.productName ?? "").toLowerCase();
  if (name.includes("anual") || name.includes("annual")) return "anual";
  if (name.includes("mensal") || name.includes("monthly")) return "mensal";
  return event.productName;
}

function accessUpdateFor(
  event: ParsedKiwifyEvent,
  now: Date,
  planByProductId: Record<string, string>,
): ProfileAccessUpdate | null {
  const paid = {
    accessStatus: "approved" as const,
    paymentStatus: "paid" as const,
    accessUntil: event.accessUntil,
  };
  const acceptance = termsAcceptance(now);
  const base = {
    kiwifySubscriptionId: event.subscriptionId,
    kiwifyCustomerEmail: event.email ?? "",
    plan: inferPlan(event, planByProductId),
    kiwifyProductId: event.productId,
    kiwifyProductName: event.productName,
    ...(event.fullName ? { fullName: event.fullName } : {}),
  };

  switch (event.eventType as KiwifyEventType) {
    case "order_approved":
    case "subscription_renewed":
      return {
        ...base,
        ...paid,
        termsAcceptedAt: acceptance.termsAcceptedAt,
        termsVersion: acceptance.termsVersion,
      };
    case "subscription_canceled":
    case "subscription_late": {
      // Não estende nem corta antes da hora: vale o período já pago.
      const stillPaid =
        event.accessUntil !== null &&
        new Date(event.accessUntil).getTime() > now.getTime() &&
        event.hasAccess !== false;
      return {
        ...base,
        accessStatus: "approved",
        paymentStatus: stillPaid ? "paid" : "pending",
        accessUntil: event.accessUntil,
        termsAcceptedAt: null,
        termsVersion: null,
      };
    }
    case "order_refunded":
    case "chargeback":
      return {
        ...base,
        accessStatus: "rejected",
        paymentStatus: "pending",
        accessUntil: now.toISOString(),
        termsAcceptedAt: null,
        termsVersion: null,
      };
    default:
      return null;
  }
}

export type KiwifyWebhookOptions = {
  /** Senha fixa inicial do comprador (env BUYER_FIXED_PASSWORD). Ausente = não inventar senha. */
  buyerFixedPassword?: string | null;
  /** IDs aceitos (produto principal + produto de teste de centavos). */
  expectedProductIds?: string[];
  planByProductId?: Record<string, string>;
  now?: Date;
};

export async function processKiwifyWebhook(
  payload: unknown,
  store: KiwifyStore,
  options: KiwifyWebhookOptions = {},
): Promise<KiwifyWebhookResult> {
  const event = parseKiwifyPayload(payload);
  const now = options.now ?? new Date();

  if (!KIWIFY_HANDLED_EVENTS.includes(event.eventType as KiwifyEventType)) {
    return {
      status: "ignored",
      eventType: event.eventType || "unknown",
      reason: "evento não libera nem remove acesso",
    };
  }
  if (
    options.expectedProductIds?.length &&
    event.productId &&
    !options.expectedProductIds.includes(event.productId)
  ) {
    return { status: "ignored", eventType: event.eventType, reason: "outro produto" };
  }
  if (!event.email) {
    return { status: "ignored", eventType: event.eventType, reason: "sem e-mail do comprador" };
  }

  const eventKey = `${event.orderId ?? event.subscriptionId ?? event.email}:${event.eventType}`;
  const claim = await store.claimEvent(eventKey, event.orderId, event.eventType);
  if (claim === "duplicate") {
    return { status: "duplicate", eventType: event.eventType };
  }

  try {
    const update = accessUpdateFor(event, now, options.planByProductId ?? {});
    if (!update) throw new Error(`Evento sem regra de acesso: ${event.eventType}`);

    // 1) Fonte da verdade primeiro: o POST da Kiwify grava no banco qual
    // e-mail comprou (ou foi reembolsado), exista conta ou não. É isso
    // que libera depois quem criar conta com o mesmo e-mail.
    const entitlementStatus = entitlementStatusForEvent(event.eventType);
    if (entitlementStatus) {
      await store.recordEntitlement({
        email: event.email,
        productKey: event.productId ?? "",
        productId: event.productId,
        productName: event.productName,
        plan: update.plan,
        orderId: event.orderId,
        subscriptionId: event.subscriptionId,
        status: entitlementStatus,
        accessUntil:
          entitlementStatus === "refunded" || entitlementStatus === "chargeback"
            ? now.toISOString()
            : event.accessUntil,
        source: "webhook",
        lastEventType: event.eventType,
        payload: {
          order_id: event.orderId,
          subscription_id: event.subscriptionId,
          product_id: event.productId,
          product_name: event.productName,
          email: event.email,
          has_access: event.hasAccess,
        },
      });
    }

    // Reembolso/cancelamento de um produto não derruba outro direito
    // vigente do mesmo e-mail (ex.: mensal reembolsado, anual ativo).
    let effectiveUpdate = update;
    if (effectiveUpdate.paymentStatus !== "paid") {
      const active = pickActiveEntitlement(
        await store.findEntitlementsByEmail(event.email),
        now,
      );
      if (active) {
        effectiveUpdate = {
          ...profileUpdateFromEntitlement(active, now),
          ...(event.fullName ? { fullName: event.fullName } : {}),
        };
      }
    }

    let userId = await store.findUserIdByEmail(event.email);
    let createdAccount = false;
    if (!userId) {
      if (effectiveUpdate.paymentStatus !== "paid") {
        await store.completeEvent(eventKey);
        return {
          status: "processed",
          eventType: event.eventType,
          createdAccount: false,
          accountPending: false,
        };
      }
      const fixedPassword = options.buyerFixedPassword?.trim();
      if (!fixedPassword) {
        // Entitlement já gravado: sem a env não inventamos senha. O
        // comprador cria a conta com o mesmo e-mail (link no e-mail da
        // Kiwify / página /acesso) e o acesso libera no cadastro.
        await store.completeEvent(eventKey);
        return {
          status: "processed",
          eventType: event.eventType,
          createdAccount: false,
          accountPending: true,
        };
      }
      userId = await store.createConfirmedUser(
        event.email,
        event.fullName,
        fixedPassword,
      );
      createdAccount = true;
    }

    await store.updateProfileAccess(userId, effectiveUpdate);
    await store.completeEvent(eventKey);
    return {
      status: "processed",
      eventType: event.eventType,
      createdAccount,
      accountPending: false,
    };
  } catch (error) {
    await store.failEvent(eventKey).catch(() => undefined);
    throw error;
  }
}
