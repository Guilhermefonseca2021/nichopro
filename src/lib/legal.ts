/**
 * Versões vigentes dos documentos legais e aceite automático.
 *
 * Ao publicar uma nova versão de Termos/Privacidade, suba a versão aqui:
 * cadastros e compras seguintes registram o aceite da nova versão em
 * profiles.terms_accepted_at / profiles.terms_version, sem etapa manual.
 */
export const TERMS_VERSION = "2026-12-29";
export const PRIVACY_VERSION = "2026-12-29";
export const LEGAL_UPDATED_LABEL = "29 de dezembro de 2026";

export type TermsAcceptance = {
  termsAcceptedAt: string;
  termsVersion: string;
};

/** Aceite registrado automaticamente no cadastro manual e na compra. */
export function termsAcceptance(now: Date = new Date()): TermsAcceptance {
  return {
    termsAcceptedAt: now.toISOString(),
    termsVersion: TERMS_VERSION,
  };
}
