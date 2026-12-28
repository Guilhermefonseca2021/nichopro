export const META_PIXEL_ID = "2089326705062780";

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
  if (typeof window === "undefined") return;
  try {
    const fbq = window.fbq;
    if (typeof fbq !== "function") return;
    if (params) fbq("track", event, params);
    else fbq("track", event);
  } catch {
    // Bloqueadores de anúncio podem invalidar o fbq; nunca quebrar a ação do usuário.
  }
}

export function trackMetaPageView() {
  trackMeta("PageView");
}
