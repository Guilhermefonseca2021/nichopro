"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

export const CARDS_PAGE_SIZE = 24;

export function Pagination({
  page,
  pageCount,
  onPage,
}: {
  page: number;
  pageCount: number;
  onPage: (page: number) => void;
}) {
  if (pageCount <= 1) return null;
  const pages: (number | "…")[] = [];
  for (let p = 1; p <= pageCount; p += 1) {
    if (p === 1 || p === pageCount || Math.abs(p - page) <= 1) {
      if (pages.length && p - (pages[pages.length - 1] as number) > 1) pages.push("…");
      pages.push(p);
    }
  }
  return (
    <nav aria-label="Paginação" className="mt-6 flex items-center justify-center gap-3">
      <button type="button" disabled={page === 1} onClick={() => onPage(page - 1)}
        className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#e7e2eb] bg-white px-3 text-xs font-semibold text-[#5b5065] disabled:opacity-40">
        <ChevronLeft size={15} /> Anterior
      </button>
      <div className="flex items-center gap-1.5" aria-live="polite">
        {pages.map((p, i) =>
          p === "…" ? (
            <span key={`gap-${i}`} className="px-1 text-xs text-[#81788a]">…</span>
          ) : (
            <button key={p} type="button" aria-current={p === page ? "page" : undefined} onClick={() => onPage(p)}
              className={`grid size-9 place-items-center rounded-lg text-xs font-bold transition ${p === page ? "bg-[#ff7a1a] text-[#2a1400]" : "border border-[#e7e2eb] bg-white text-[#5b5065] hover:border-[#ffb27a]"}`}>
              {p}
            </button>
          ),
        )}
      </div>
      <button type="button" disabled={page === pageCount} onClick={() => onPage(page + 1)}
        className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#e7e2eb] bg-white px-3 text-xs font-semibold text-[#5b5065] disabled:opacity-40">
        Próxima <ChevronRight size={15} />
      </button>
    </nav>
  );
}
