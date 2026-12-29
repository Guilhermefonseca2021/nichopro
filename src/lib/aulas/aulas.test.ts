import { describe, expect, it } from "vitest";
import {
  aulaStoragePath,
  canManageAulas,
  canSeeTutorial,
  isAulaStoragePath,
  sanitizeAulaInput,
  validateAulaUpload,
  visibleAulas,
  type Aula,
} from "./aulas";

const NOW = new Date("2026-12-29T12:00:00.000Z");
const cliente = { role: "user", access_status: "approved", access_until: null };
const admin = { role: "admin", access_status: "approved", access_until: null };

describe("quem vê o quê", () => {
  it("Tutorial: cliente aprovado e admin veem; pendente/expirado não", () => {
    expect(canSeeTutorial(cliente, NOW)).toBe(true);
    expect(canSeeTutorial(admin, NOW)).toBe(true);
    expect(canSeeTutorial({ ...cliente, access_status: "pending" }, NOW)).toBe(false);
    expect(
      canSeeTutorial({ ...cliente, access_until: "2026-12-01T00:00:00.000Z" }, NOW),
    ).toBe(false);
    expect(canSeeTutorial(null, NOW)).toBe(false);
  });

  it("Subir aulas: somente admin (menu e API usam a mesma regra)", () => {
    expect(canManageAulas(admin)).toBe(true);
    expect(canManageAulas(cliente)).toBe(false);
    expect(canManageAulas(null)).toBe(false);
  });

  it("cliente só lista publicadas, na ordem; admin lista tudo", () => {
    const aulas = [
      { id: "2", publicado: true, ordem: 2, created_at: "2026-12-29T10:00:00Z" },
      { id: "rascunho", publicado: false, ordem: 0, created_at: "2026-12-29T09:00:00Z" },
      { id: "1", publicado: true, ordem: 1, created_at: "2026-12-29T11:00:00Z" },
    ] as Aula[];
    expect(visibleAulas(aulas, false).map((a) => a.id)).toEqual(["1", "2"]);
    expect(visibleAulas(aulas, true).map((a) => a.id)).toEqual([
      "rascunho",
      "1",
      "2",
    ]);
  });
});

describe("upload direto pro Storage", () => {
  it("aceita MP4/WebM até 200 MB e recusa tipo/tamanho inválidos", () => {
    expect(
      validateAulaUpload({ kind: "video", fileName: "a.mp4", contentType: "video/mp4", size: 50_000_000 }),
    ).toEqual({ ok: true, extension: "mp4" });
    expect(
      validateAulaUpload({ kind: "video", fileName: "a.mov", contentType: "video/quicktime", size: 10 }),
    ).toMatchObject({ ok: false });
    expect(
      validateAulaUpload({ kind: "video", fileName: "a.mp4", contentType: "video/mp4", size: 201 * 1024 * 1024 }),
    ).toMatchObject({ ok: false });
    expect(
      validateAulaUpload({ kind: "poster", fileName: "p.jpg", contentType: "image/jpeg", size: 100_000 }),
    ).toEqual({ ok: true, extension: "jpg" });
  });

  it("caminho no bucket é uuid sanitizado, sem nome do usuário", () => {
    const uuid = "123e4567-e89b-12d3-a456-426614174000";
    expect(aulaStoragePath("video", "mp4", uuid)).toBe(`videos/${uuid}.mp4`);
    expect(isAulaStoragePath(`videos/${uuid}.mp4`)).toBe(true);
    expect(isAulaStoragePath("../../etc/passwd")).toBe(false);
    expect(isAulaStoragePath("videos/qualquer.mp4")).toBe(false);
  });

  it("metadados sanitizados: título obrigatório, ordem inteira", () => {
    expect(sanitizeAulaInput({ titulo: "  Aula 1 ", ordem: 1.9, publicado: true })).toEqual({
      titulo: "Aula 1",
      descricao: "",
      ordem: 1,
      publicado: true,
    });
    expect(sanitizeAulaInput({ titulo: "x" })).toMatchObject({ error: expect.any(String) });
  });
});
