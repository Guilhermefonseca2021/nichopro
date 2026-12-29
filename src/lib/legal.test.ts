import { describe, expect, it } from "vitest";
import { TERMS_VERSION, termsAcceptance } from "./legal";

describe("aceite automático dos termos", () => {
  it("registra timestamp e versão vigente sem etapa manual", () => {
    const now = new Date("2026-12-29T15:00:00.000Z");
    expect(termsAcceptance(now)).toEqual({
      termsAcceptedAt: "2026-12-29T15:00:00.000Z",
      termsVersion: TERMS_VERSION,
    });
    expect(TERMS_VERSION).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
