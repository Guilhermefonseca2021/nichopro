import { termsAcceptance } from "@/lib/legal";

/**
 * Direitos de compra (entitlements) por e-mail — fonte da verdade de
 * "qual e-mail comprou", independente de existir conta no site.
 *
 * O webhook da Kiwify grava o entitlement ANTES de mexer em conta/perfil.
 * Depois, qualquer ordem funciona:
 * - compra → conta: ao criar conta com o mesmo e-mail, libera na hora;
 * - conta → compra: o webhook encontra o perfil e libera;
 * - conta antiga + entitlement gravado depois (backfill): a reconciliação
 *   no primeiro acesso ao dashboard libera sozinha.
 *
 * Um entitlement por (e-mail normalizado + produto): o evento mais
 * recente daquele produto vence; produtos diferentes coexistem (mensal
 * reembolsado não derruba um anual ativo, por exemplo).
 */

export type EntitlementStatus =
  | "approved"
  | "cancelled"
  | "refunded"
  | "chargeback";

export type EntitlementRecord = {
  /** Sempre normalizado: trim + minúsculas. */
  email: string;
  /** product_id da Kiwify; "" quando o payload/backfill não traz. */
  productKey: string;
  productId: string | null;
  productName: string | null;
  plan: string | null;
  orderId: string | null;
  subscriptionId: string | null;
  status: EntitlementStatus;
  /** Fim do período pago; null = sem vencimento conhecido (backfill). */
  accessUntil: string | null;
  source: "webhook" | "backfill";
  lastEventType: string;
  payload: Record<string, unknown>;
};

/** E-mail é a chave do direito: caixa e espaços nunca podem quebrar o casamento. */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function entitlementStatusForEvent(
  eventType: string,
): EntitlementStatus | null {
  switch (eventType) {
    case "order_approved":
    case "subscription_renewed":
      return "approved";
    case "subscription_canceled":
    case "subscription_late":
      return "cancelled";
    case "order_refunded":
      return "refunded";
    case "chargeback":
      return "chargeback";
    default:
      return null;
  }
}

/**
 * Direito vigente agora?
 * - approved: vale até access_until (null = sem vencimento conhecido);
 * - cancelled: vale só até o fim do período já pago (access_until futuro);
 * - refunded/chargeback: nunca vale.
 */
export function isEntitlementActive(
  entitlement: Pick<EntitlementRecord, "status" | "accessUntil">,
  now: Date = new Date(),
): boolean {
  if (entitlement.status === "approved") {
    return (
      entitlement.accessUntil === null ||
      new Date(entitlement.accessUntil).getTime() > now.getTime()
    );
  }
  if (entitlement.status === "cancelled") {
    return (
      entitlement.accessUntil !== null &&
      new Date(entitlement.accessUntil).getTime() > now.getTime()
    );
  }
  return false;
}

/** Entre vários direitos do mesmo e-mail, o vigente com maior prazo vence. */
export function pickActiveEntitlement(
  entitlements: EntitlementRecord[],
  now: Date = new Date(),
): EntitlementRecord | null {
  const active = entitlements.filter((item) => isEntitlementActive(item, now));
  if (!active.length) return null;
  return active.sort((a, b) => {
    const untilA = a.accessUntil ? new Date(a.accessUntil).getTime() : Infinity;
    const untilB = b.accessUntil ? new Date(b.accessUntil).getTime() : Infinity;
    return untilB - untilA;
  })[0];
}

export type EntitlementProfileUpdate = {
  accessStatus: "approved";
  paymentStatus: "paid";
  accessUntil: string | null;
  kiwifySubscriptionId: string | null;
  kiwifyCustomerEmail: string;
  plan: string | null;
  kiwifyProductId: string | null;
  kiwifyProductName: string | null;
  termsAcceptedAt: string;
  termsVersion: string;
};

/** Campos do perfil quando um direito vigente libera a conta. */
export function profileUpdateFromEntitlement(
  entitlement: EntitlementRecord,
  now: Date = new Date(),
): EntitlementProfileUpdate {
  const acceptance = termsAcceptance(now);
  return {
    accessStatus: "approved",
    paymentStatus: "paid",
    accessUntil: entitlement.accessUntil,
    kiwifySubscriptionId: entitlement.subscriptionId,
    kiwifyCustomerEmail: entitlement.email,
    plan: entitlement.plan,
    kiwifyProductId: entitlement.productId,
    kiwifyProductName: entitlement.productName,
    termsAcceptedAt: acceptance.termsAcceptedAt,
    termsVersion: acceptance.termsVersion,
  };
}

export interface EntitlementStore {
  /** Grava/atualiza o direito (upsert por e-mail+produto). Idempotente. */
  recordEntitlement(record: EntitlementRecord): Promise<void>;
  /** Todos os direitos daquele e-mail (normalizado), qualquer status. */
  findEntitlementsByEmail(email: string): Promise<EntitlementRecord[]>;
  /** Aplica a liberação no perfil da conta. */
  applyEntitlementToProfile(
    userId: string,
    update: EntitlementProfileUpdate,
  ): Promise<void>;
}

/**
 * Reconciliação compra↔conta: se o e-mail tem direito vigente, libera o
 * perfil agora (aprovado+pago+plano+aceite). Sem direito vigente, não
 * mexe em nada — a conta segue o fluxo normal de aprovação.
 * Usado no cadastro e no primeiro acesso ao dashboard.
 */
export async function reconcileEntitlementForUser(
  userId: string,
  email: string,
  store: EntitlementStore,
  now: Date = new Date(),
): Promise<{ granted: boolean; plan: string | null }> {
  const normalized = normalizeEmail(email);
  if (!normalized) return { granted: false, plan: null };
  const entitlements = await store.findEntitlementsByEmail(normalized);
  const active = pickActiveEntitlement(entitlements, now);
  if (!active) return { granted: false, plan: null };
  await store.applyEntitlementToProfile(
    userId,
    profileUpdateFromEntitlement(active, now),
  );
  return { granted: true, plan: active.plan };
}
