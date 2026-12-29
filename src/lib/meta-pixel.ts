/**
 * Meta Pixel — cobertura total da plataforma.
 *
 * O componente <MetaPixel /> vive no layout raiz, então roda em todas as
 * rotas (landing, /entrar, /assinar, /termos, /privacidade, /obrigado e
 * /dashboard). PageView dispara no primeiro carregamento (snippet base) e
 * a cada navegação SPA (troca de pathname), sem duplicar.
 *
 * Além do PageView, disparamos o evento customizado ScrollDepth quando a
 * pessoa rola 20%, 50%, 75% e 100% da página — uma vez por percentual e
 * por página (o conjunto de disparados zera ao trocar de rota).
 *
 * O ID vem de NEXT_PUBLIC_META_PIXEL_ID; sem a variável, cai no ID já
 * usado em produção para não desligar o rastreamento num deploy sem env.
 * Para desligar de propósito, defina NEXT_PUBLIC_META_PIXEL_ID=off.
 */

const FALLBACK_PIXEL_ID = "2089326705062780";

export function resolveMetaPixelId(
  envValue: string | undefined,
): string | null {
  const value = envValue?.trim();
  if (!value) return FALLBACK_PIXEL_ID;
  if (value.toLowerCase() === "off" || value === "0") return null;
  return value;
}

export const META_PIXEL_ID = resolveMetaPixelId(
  process.env.NEXT_PUBLIC_META_PIXEL_ID,
);

export type MetaEventName =
  | "PageView"
  | "Lead"
  | "CompleteRegistration"
  | "ViewContent"
  | "InitiateCheckout"
  | "Purchase";

export type MetaEventParams = Record<
  string,
  string | number | boolean | string[] | number[]
>;

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown;
  }
}

export function trackMeta(event: MetaEventName, params?: MetaEventParams) {
  if (typeof window === "undefined" || !META_PIXEL_ID) return;
  try {
    const fbq = window.fbq;
    if (typeof fbq !== "function") return;
    if (params) fbq("track", event, params);
    else fbq("track", event);
  } catch {
    // Bloqueadores de anúncio podem invalidar o fbq; nunca quebrar a ação do usuário.
  }
}

export function trackMetaCustom(event: string, params?: MetaEventParams) {
  if (typeof window === "undefined" || !META_PIXEL_ID) return;
  try {
    const fbq = window.fbq;
    if (typeof fbq !== "function") return;
    if (params) fbq("trackCustom", event, params);
    else fbq("trackCustom", event);
  } catch {
    // Idem: rastreamento nunca quebra a navegação.
  }
}

export function trackMetaPageView() {
  trackMeta("PageView");
}

/**
 * Decide se uma troca de rota deve disparar PageView.
 * `lastTracked === null` é o primeiro carregamento (o snippet base já
 * disparou); mesma rota de novo não duplica.
 */
export function shouldTrackPageView(
  lastTracked: string | null,
  pathname: string,
): boolean {
  if (lastTracked === null) return false;
  return lastTracked !== pathname;
}

export const SCROLL_DEPTH_THRESHOLDS = [20, 50, 75, 100] as const;
export type ScrollDepthPercent = (typeof SCROLL_DEPTH_THRESHOLDS)[number];

/**
 * Percentual rolado da página (0–100). Página que cabe na tela conta como
 * 100% vista. Valores são limitados ao intervalo para absorver overscroll.
 */
export function scrollDepthPercent(input: {
  scrollY: number;
  viewportHeight: number;
  documentHeight: number;
}): number {
  const { scrollY, viewportHeight, documentHeight } = input;
  if (documentHeight <= viewportHeight) return 100;
  const percent = ((scrollY + viewportHeight) / documentHeight) * 100;
  return Math.min(100, Math.max(0, percent));
}

/**
 * Limiares cruzados no percentual atual que ainda não dispararam nesta
 * página. Quem pula direto pro fim cruza todos de uma vez.
 */
export function crossedScrollThresholds(
  percent: number,
  alreadySent: ReadonlySet<number>,
): ScrollDepthPercent[] {
  return SCROLL_DEPTH_THRESHOLDS.filter(
    (threshold) => percent >= threshold && !alreadySent.has(threshold),
  );
}

export function trackScrollDepth(percent: ScrollDepthPercent, pathname: string) {
  trackMetaCustom("ScrollDepth", {
    percent,
    page_path: pathname,
  });
}
