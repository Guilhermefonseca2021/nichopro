import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { TERMS_VERSION } from "@/lib/legal";
import type { EntitlementRecord } from "./entitlements";
import {
  inferPlan,
  isValidKiwifySignature,
  parseKiwifyPayload,
  processKiwifyWebhook,
  type KiwifyStore,
  type ProfileAccessUpdate,
} from "./webhook";

const NOW = new Date("2026-12-29T12:00:00.000Z");
const ACCESS_UNTIL = "2027-01-29T12:00:00.000Z";

function payload(eventType: string, overrides: Record<string, unknown> = {}) {
  return {
    webhook_event_type: eventType,
    order_id: "order-1",
    order_status: "paid",
    Customer: { full_name: "Cliente Teste", email: "Cliente@Exemplo.com" },
    Product: { product_id: "prod-mensal", product_name: "NichoPro Mensal" },
    Subscription: {
      id: "sub-1",
      customer_access: { has_access: true, access_until: ACCESS_UNTIL },
    },
    ...overrides,
  };
}

function fakeStore(existingUsers: Record<string, string> = {}) {
  const events = new Map<string, string>();
  const updates: Array<{ userId: string; update: ProfileAccessUpdate }> = [];
  const created: string[] = [];
  const createdPasswords: string[] = [];
  const entitlements = new Map<string, EntitlementRecord>();
  const store: KiwifyStore = {
    async claimEvent(eventKey) {
      if (events.has(eventKey) && events.get(eventKey) !== "failed") {
        return "duplicate";
      }
      events.set(eventKey, "processing");
      return "claimed";
    },
    async completeEvent(eventKey) {
      events.set(eventKey, "processed");
    },
    async failEvent(eventKey) {
      events.set(eventKey, "failed");
    },
    async findUserIdByEmail(email) {
      return existingUsers[email] ?? null;
    },
    async createConfirmedUser(email, _fullName, password) {
      created.push(email);
      createdPasswords.push(password);
      existingUsers[email] = "new-user-id";
      return "new-user-id";
    },
    async updateProfileAccess(userId, update) {
      updates.push({ userId, update });
    },
    async recordEntitlement(record) {
      entitlements.set(`${record.email}|${record.productKey}`, record);
    },
    async findEntitlementsByEmail(email) {
      return [...entitlements.values()].filter((item) => item.email === email);
    },
  };
  return { store, updates, created, createdPasswords, events, entitlements };
}

describe("assinatura do webhook da Kiwify", () => {
  it("aceita HMAC-SHA1 do corpo cru e recusa assinatura inválida", () => {
    const body = JSON.stringify(payload("order_approved"));
    const signature = createHmac("sha1", "token-secreto")
      .update(body, "utf8")
      .digest("hex");
    expect(isValidKiwifySignature(body, signature, "token-secreto")).toBe(true);
    expect(isValidKiwifySignature(body, "0".repeat(40), "token-secreto")).toBe(false);
    expect(isValidKiwifySignature(body, null, "token-secreto")).toBe(false);
    expect(isValidKiwifySignature(`${body} `, signature, "token-secreto")).toBe(false);
    expect(isValidKiwifySignature(body, signature, "")).toBe(false);
  });
});

describe("parse e plano", () => {
  it("extrai produto, e-mail normalizado e access_until", () => {
    const event = parseKiwifyPayload(payload("order_approved"));
    expect(event).toMatchObject({
      productId: "prod-mensal",
      productName: "NichoPro Mensal",
      email: "cliente@exemplo.com",
      accessUntil: ACCESS_UNTIL,
    });
  });

  it("infere mensal/anual do nome e respeita o mapa produto→plano", () => {
    expect(inferPlan({ productId: "x", productName: "NichoPro Anual" })).toBe("anual");
    expect(inferPlan({ productId: "x", productName: "NichoPro Mensal" })).toBe("mensal");
    expect(
      inferPlan({ productId: "prod-teste", productName: "Teste" }, { "prod-teste": "mensal" }),
    ).toBe("mensal");
    expect(inferPlan({ productId: null, productName: null })).toBeNull();
  });
});

describe("processKiwifyWebhook — liberação automática", () => {
  it("compra sem conta: cria com a senha fixa da env, aprova+pago, plano/aceite (e-mail é da Kiwify)", async () => {
    const { store, updates, created, createdPasswords } = fakeStore();
    const result = await processKiwifyWebhook(payload("order_approved"), store, {
      now: NOW,
      buyerFixedPassword: "senha-fixa-teste",
    });
    expect(result).toEqual({
      status: "processed",
      eventType: "order_approved",
      createdAccount: true,
      accountPending: false,
    });
    expect(created).toEqual(["cliente@exemplo.com"]);
    expect(createdPasswords).toEqual(["senha-fixa-teste"]);
    expect(updates[0].update).toMatchObject({
      accessStatus: "approved",
      paymentStatus: "paid",
      accessUntil: ACCESS_UNTIL,
      plan: "mensal",
      termsAcceptedAt: NOW.toISOString(),
      termsVersion: TERMS_VERSION,
    });
  });

  it("conta existente que compra: libera sem resetar a senha dela", async () => {
    const { store, updates, created, createdPasswords } = fakeStore({
      "cliente@exemplo.com": "user-9",
    });
    const result = await processKiwifyWebhook(payload("order_approved"), store, {
      now: NOW,
      buyerFixedPassword: "senha-fixa-teste",
    });
    expect(result).toMatchObject({ createdAccount: false, accountPending: false });
    expect(created).toEqual([]);
    expect(createdPasswords).toEqual([]);
    expect(updates[0].update).toMatchObject({
      accessStatus: "approved",
      paymentStatus: "paid",
    });
  });

  it("renovação libera sem recriar conta", async () => {
    const { store, updates } = fakeStore({
      "cliente@exemplo.com": "user-9",
    });
    const result = await processKiwifyWebhook(
      payload("subscription_renewed"),
      store,
      { now: NOW, buyerFixedPassword: "senha-fixa-teste" },
    );
    expect(result).toMatchObject({ status: "processed", createdAccount: false });
    expect(updates[0].update.paymentStatus).toBe("paid");
  });

  it("evento duplicado não duplica conta nem liberação", async () => {
    const { store, updates, created } = fakeStore();
    await processKiwifyWebhook(payload("order_approved"), store, { now: NOW, buyerFixedPassword: "senha-fixa-teste" });
    const second = await processKiwifyWebhook(payload("order_approved"), store, {
      now: NOW,
      buyerFixedPassword: "senha-fixa-teste",
    });
    expect(second.status).toBe("duplicate");
    expect(created).toHaveLength(1);
    expect(updates).toHaveLength(1);
  });

  it("reembolso e chargeback revogam na hora, sem mexer no aceite", async () => {
    for (const eventType of ["order_refunded", "chargeback"]) {
      const { store, updates } = fakeStore({
        "cliente@exemplo.com": "user-9",
      });
      await processKiwifyWebhook(payload(eventType), store, { now: NOW, buyerFixedPassword: "senha-fixa-teste" });
      expect(updates[0].update).toMatchObject({
        accessStatus: "rejected",
        paymentStatus: "pending",
        accessUntil: NOW.toISOString(),
        termsAcceptedAt: null,
      });
    }
  });

  it("cancelamento mantém o acesso até o fim do período pago", async () => {
    const { store, updates } = fakeStore({ "cliente@exemplo.com": "user-9" });
    await processKiwifyWebhook(payload("subscription_canceled"), store, {
      now: NOW,
      buyerFixedPassword: "senha-fixa-teste",
    });
    expect(updates[0].update).toMatchObject({
      accessStatus: "approved",
      paymentStatus: "paid",
      accessUntil: ACCESS_UNTIL,
    });
  });

  it("Pix/boleto gerado não libera nem cria conta", async () => {
    const { store, updates, created } = fakeStore();
    for (const eventType of ["pix_created", "billet_created"]) {
      const result = await processKiwifyWebhook(payload(eventType), store, {
        now: NOW,
      buyerFixedPassword: "senha-fixa-teste",
      });
      expect(result.status).toBe("ignored");
    }
    expect(updates).toEqual([]);
    expect(created).toEqual([]);
  });

  it("produto fora da lista é ignorado; produto de teste listado é aceito", async () => {
    const { store, updates } = fakeStore({ "cliente@exemplo.com": "user-9" });
    const ignored = await processKiwifyWebhook(payload("order_approved"), store, {
      now: NOW,
      buyerFixedPassword: "senha-fixa-teste",
      expectedProductIds: ["outro-produto"],
    });
    expect(ignored).toMatchObject({ status: "ignored", reason: "outro produto" });
    expect(updates).toEqual([]);

    const accepted = await processKiwifyWebhook(
      payload("order_approved", {
        Product: { product_id: "prod-teste-centavos", product_name: "Teste" },
      }),
      store,
      {
        now: NOW,
      buyerFixedPassword: "senha-fixa-teste",
        expectedProductIds: ["prod-mensal", "prod-teste-centavos"],
        planByProductId: { "prod-teste-centavos": "mensal" },
      },
    );
    expect(accepted.status).toBe("processed");
    expect(updates[0].update.plan).toBe("mensal");
  });

  it("falha no meio marca o evento como failed para a Kiwify reenviar", async () => {
    const { store, events } = fakeStore({ "cliente@exemplo.com": "user-9" });
    store.updateProfileAccess = async () => {
      throw new Error("banco fora do ar");
    };
    await expect(
      processKiwifyWebhook(payload("order_approved"), store, { now: NOW, buyerFixedPassword: "senha-fixa-teste" }),
    ).rejects.toThrow("banco fora do ar");
    expect(events.get("order-1:order_approved")).toBe("failed");
  });

  it("grava o entitlement por e-mail mesmo sem conta (fonte da verdade)", async () => {
    const { store, entitlements } = fakeStore();
    await processKiwifyWebhook(payload("order_approved"), store, { now: NOW, buyerFixedPassword: "senha-fixa-teste" });
    const record = entitlements.get("cliente@exemplo.com|prod-mensal");
    expect(record).toMatchObject({
      email: "cliente@exemplo.com",
      productId: "prod-mensal",
      plan: "mensal",
      orderId: "order-1",
      status: "approved",
      accessUntil: ACCESS_UNTIL,
      source: "webhook",
    });
  });

  it("reembolso sem conta grava entitlement revogado e não cria conta", async () => {
    const { store, entitlements, created, updates } = fakeStore();
    const result = await processKiwifyWebhook(payload("order_refunded"), store, {
      now: NOW,
      buyerFixedPassword: "senha-fixa-teste",
    });
    expect(result.status).toBe("processed");
    expect(created).toEqual([]);
    expect(updates).toEqual([]);
    expect(entitlements.get("cliente@exemplo.com|prod-mensal")?.status).toBe(
      "refunded",
    );
  });

  it("reembolso do mensal não derruba anual ativo do mesmo e-mail", async () => {
    const { store, updates, entitlements } = fakeStore({
      "cliente@exemplo.com": "user-9",
    });
    entitlements.set("cliente@exemplo.com|prod-anual", {
      email: "cliente@exemplo.com",
      productKey: "prod-anual",
      productId: "prod-anual",
      productName: "NichoPro Anual",
      plan: "anual",
      orderId: "order-anual",
      subscriptionId: "sub-anual",
      status: "approved",
      accessUntil: "2027-12-29T12:00:00.000Z",
      source: "webhook",
      lastEventType: "order_approved",
      payload: {},
    });
    await processKiwifyWebhook(payload("order_refunded"), store, { now: NOW, buyerFixedPassword: "senha-fixa-teste" });
    expect(updates[0].update).toMatchObject({
      accessStatus: "approved",
      paymentStatus: "paid",
      plan: "anual",
    });
    expect(entitlements.get("cliente@exemplo.com|prod-mensal")?.status).toBe(
      "refunded",
    );
  });

  it("mesmo pedido reenviado não duplica entitlement", async () => {
    const { store, entitlements } = fakeStore();
    await processKiwifyWebhook(payload("order_approved"), store, { now: NOW, buyerFixedPassword: "senha-fixa-teste" });
    await processKiwifyWebhook(payload("order_approved"), store, { now: NOW, buyerFixedPassword: "senha-fixa-teste" });
    expect(entitlements.size).toBe(1);
  });
});

describe("senha fixa inicial (BUYER_FIXED_PASSWORD)", () => {
  it("sem a env: entitlement grava, conta não nasce com senha inventada", async () => {
    const { store, created, createdPasswords, entitlements } = fakeStore();
    const result = await processKiwifyWebhook(payload("order_approved"), store, {
      now: NOW,
    });
    expect(result).toMatchObject({
      status: "processed",
      createdAccount: false,
      accountPending: true,
    });
    expect(created).toEqual([]);
    expect(createdPasswords).toEqual([]);
    expect([...entitlements.values()][0]).toMatchObject({
      email: "cliente@exemplo.com",
      status: "approved",
    });
  });
});
