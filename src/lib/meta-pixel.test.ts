import { describe, expect, it } from "vitest";
import {
  crossedScrollThresholds,
  resolveMetaPixelId,
  scrollDepthPercent,
  shouldTrackPageView,
} from "./meta-pixel";

describe("resolveMetaPixelId", () => {
  it("usa a env quando definida e o ID de produção como fallback", () => {
    expect(resolveMetaPixelId("123456")).toBe("123456");
    expect(resolveMetaPixelId(undefined)).toBe("2089326705062780");
    expect(resolveMetaPixelId("  ")).toBe("2089326705062780");
  });

  it("off/0 desliga o pixel (no-op)", () => {
    expect(resolveMetaPixelId("off")).toBeNull();
    expect(resolveMetaPixelId("0")).toBeNull();
  });
});

describe("shouldTrackPageView (cobertura SPA sem duplicar)", () => {
  it("primeiro carregamento não duplica o PageView do snippet base", () => {
    expect(shouldTrackPageView(null, "/")).toBe(false);
  });

  it("troca de rota dispara; mesma rota não", () => {
    expect(shouldTrackPageView("/", "/assinar")).toBe(true);
    expect(shouldTrackPageView("/assinar", "/dashboard")).toBe(true);
    expect(shouldTrackPageView("/dashboard", "/dashboard")).toBe(false);
  });
});

describe("scrollDepthPercent", () => {
  const page = { viewportHeight: 1000, documentHeight: 5000 };

  it("calcula o percentual visto da página", () => {
    expect(scrollDepthPercent({ ...page, scrollY: 0 })).toBe(20);
    expect(scrollDepthPercent({ ...page, scrollY: 1500 })).toBe(50);
    expect(scrollDepthPercent({ ...page, scrollY: 2750 })).toBe(75);
    expect(scrollDepthPercent({ ...page, scrollY: 4000 })).toBe(100);
  });

  it("página que cabe na tela conta como 100% e overscroll é limitado", () => {
    expect(
      scrollDepthPercent({ scrollY: 0, viewportHeight: 1000, documentHeight: 800 }),
    ).toBe(100);
    expect(scrollDepthPercent({ ...page, scrollY: 99999 })).toBe(100);
    expect(scrollDepthPercent({ ...page, scrollY: -500 })).toBe(10);
  });
});

describe("crossedScrollThresholds (20/50/75/100 uma vez por página)", () => {
  it("dispara cada limiar ao ser cruzado", () => {
    const sent = new Set<number>();
    expect(crossedScrollThresholds(19.9, sent)).toEqual([]);
    expect(crossedScrollThresholds(20, sent)).toEqual([20]);
    sent.add(20);
    expect(crossedScrollThresholds(49, sent)).toEqual([]);
    expect(crossedScrollThresholds(50, sent)).toEqual([50]);
    sent.add(50);
    expect(crossedScrollThresholds(80, sent)).toEqual([75]);
    sent.add(75);
    expect(crossedScrollThresholds(100, sent)).toEqual([100]);
  });

  it("pulo direto pro fim cruza todos e nenhum repete", () => {
    const sent = new Set<number>();
    expect(crossedScrollThresholds(100, sent)).toEqual([20, 50, 75, 100]);
    for (const t of [20, 50, 75, 100]) sent.add(t);
    expect(crossedScrollThresholds(100, sent)).toEqual([]);
  });
});
