import type { ReactNode } from "react";

export function SectionTag({
  children,
  tone = "dark",
}: {
  children: ReactNode;
  tone?: "dark" | "light";
}) {
  if (tone === "light") {
    return (
      <span className="inline-flex rounded-full border border-ember/25 bg-ember/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-ember">
        {children}
      </span>
    );
  }
  return (
    <span className="inline-flex rounded-full border border-orange/40 bg-orange/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-orange">
      {children}
    </span>
  );
}
