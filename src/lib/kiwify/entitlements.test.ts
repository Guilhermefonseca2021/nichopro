import { describe, expect, it } from "vitest";
import { TERMS_VERSION } from "@/lib/legal";
import {
  entitlementStatusForEvent,
  isEntitlementActive,
  normalizeEmail,
  pickActiveEntitlement,
  reconcileEntitlementForUser,
  type EntitlementProfileUpdate,
  type EntitlementRecord,
  type EntitlementStore,
} from "./entitlements";

const NOW = new Date("2026-12-29T12:00:00.000Z");
const FUTURE = "2027-01-29T12:00:00.000Z";
const PAST = "2026-11-29T12:00:00.000Z";

function entitlement(
  overrides: Partial<EntitlementRecord> = {},
): EntitlementRecord {
  return {
    email: "irmao@exemplo.com",
    productKey: "prod-mensal",
    productId: "prod-mensal",
    productName: "NichoPro Mensal",
    plan: "mensal",
    orderId: "order-1",
    subscriptionId: "sub-1",
    status: "approved",
    accessUntil: FUTURE,
    source: "webhook",
    lastEventType: "order_approved",
    payload: {},
    ...overrides,
  };
}

function fakeStore(records: EntitlementRecord[] = []) {
  const applied: Array<{ userId: string; update: EntitlementProfileUpdate }> =
    [];
  const store: EntitlementStore = {
    async recordEntitlement(record) {
      const index = records.findIndex(
        (item) =>
          item.email === record.email && item.productKey === record.productKey,
      );
      if (index >= 0) records[index] = record;
      else records.push(record);
    },
    async findEntitlementsByEmail(email) {
      return records.filter((item) => item.email === email);
    },
    async applyEntitlementToProfile(userId, update) {
      applied.push({ userId, update });
    },
  };
  return { store, applied, records };
}

describe("normalização e status do entitlement", () => {
  it("e-mail casa independente de caixa e espaços", () => {
    expect(normalizeEmail("  Irmao@Exemplo.COM ")).toBe("irmao@exemplo.com");
  });

  it("mapeia eventos da Kiwify para status do direito", () => {
    expect(entitlementStatusForEvent("order_approved")).toBe("approved");
    expect(entitlementStatusForEvent("subscription_renewed")).toBe("approved");
    expect(entitlementStatusForEvent("subscription_canceled")).toBe("cancelled");
    expect(entitlementStatusForEvent("order_refunded")).toBe("refunded");
    expect(entitlementStatusForEvent("chargeback")).toBe("chargeback");
    expect(entitlementStatusForEvent("pix_created")).toBeNull();
  });

  it("vigência: aprovado até o prazo, cancelado só no período pago, reembolso nunca", () => {
    expect(isEntitlementActive(entitlement(), NOW)).toBe(true);
    expect(isEntitlementActive(entitlement({ accessUntil: null }), NOW)).toBe(true);
    expect(isEntitlementActive(entitlement({ accessUntil: PAST }), NOW)).toBe(false);
    expect(
      isEntitlementActive(entitlement({ status: "cancelled" }), NOW),
    ).toBe(true);
    expect(
      isEntitlementActive(
        entitlement({ status: "cancelled", accessUntil: PAST }),
        NOW,
      ),
    ).toBe(false);
    expect(
      isEntitlementActive(entitlement({ status: "refunded" }), NOW),
    ).toBe(false);
    expect(
      isEntitlementActive(entitlement({ status: "chargeback" }), NOW),
    ).toBe(false);
  });

  it("entre direitos vigentes, vence o de maior prazo", () => {
    const picked = pickActiveEntitlement(
      [
        entitlement(),
        entitlement({
          productKey: "prod-anual",
          plan: "anual",
          accessUntil: "2027-12-29T12:00:00.000Z",
        }),
        entitlement({ productKey: "prod-x", status: "refunded" }),
      ],
      NOW,
    );
    expect(picked?.plan).toBe("anual");
  });
});

describe("reconciliação compra↔conta (todas as ordens)", () => {
  it("comprou antes, criou conta depois com o mesmo e-mail: libera aprovado+pago+plano+aceite", async () => {
    const { store, applied } = fakeStore([entitlement()]);
    const result = await reconcileEntitlementForUser(
      "user-irmao",
      "  IRMAO@exemplo.com ",
      store,
      NOW,
    );
    expect(result).toEqual({ granted: true, plan: "mensal" });
    expect(applied).toHaveLength(1);
    expect(applied[0].userId).toBe("user-irmao");
    expect(applied[0].update).toMatchObject({
      accessStatus: "approved",
      paymentStatus: "paid",
      accessUntil: FUTURE,
      plan: "mensal",
      kiwifyCustomerEmail: "irmao@exemplo.com",
      termsAcceptedAt: NOW.toISOString(),
      termsVersion: TERMS_VERSION,
    });
  });

  it("e-mail que nunca comprou: não libera, conta segue aguardando aprovação", async () => {
    const { store, applied } = fakeStore([entitlement()]);
    const result = await reconcileEntitlementForUser(
      "user-novo",
      "outro@exemplo.com",
      store,
      NOW,
    );
    expect(result).toEqual({ granted: false, plan: null });
    expect(applied).toEqual([]);
  });

  it("conta pré-existente + backfill gravado depois: reconciliação no dashboard libera", async () => {
    const { store, applied } = fakeStore();
    const before = await reconcileEntitlementForUser(
      "user-antigo",
      "irmao@exemplo.com",
      store,
      NOW,
    );
    expect(before.granted).toBe(false);

    // Backfill dos compradores antigos entra depois da conta existir.
    await store.recordEntitlement(
      entitlement({ source: "backfill", lastEventType: "backfill" }),
    );
    const after = await reconcileEntitlementForUser(
      "user-antigo",
      "irmao@exemplo.com",
      store,
      NOW,
    );
    expect(after).toEqual({ granted: true, plan: "mensal" });
    expect(applied).toHaveLength(1);
  });

  it("reembolso revoga: direito reembolsado não libera conta nova", async () => {
    const { store, applied } = fakeStore([
      entitlement({ status: "refunded", accessUntil: NOW.toISOString() }),
    ]);
    const result = await reconcileEntitlementForUser(
      "user-irmao",
      "irmao@exemplo.com",
      store,
      NOW,
    );
    expect(result.granted).toBe(false);
    expect(applied).toEqual([]);
  });

  it("direito vencido não libera; renovação (novo access_until) volta a liberar", async () => {
    const { store, applied } = fakeStore([
      entitlement({ accessUntil: PAST }),
    ]);
    expect(
      (await reconcileEntitlementForUser("u1", "irmao@exemplo.com", store, NOW))
        .granted,
    ).toBe(false);
    await store.recordEntitlement(entitlement({ accessUntil: FUTURE }));
    expect(
      (await reconcileEntitlementForUser("u1", "irmao@exemplo.com", store, NOW))
        .granted,
    ).toBe(true);
    expect(applied).toHaveLength(1);
  });
});
