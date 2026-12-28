"use client";

import { useEffect } from "react";

/** Spotlight premium: luz radial da marca seguindo o mouse + brilho nos cards. */
export function Spotlight() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const glow = document.createElement("div");
    glow.setAttribute("aria-hidden", "true");
    glow.style.cssText =
      "position:fixed;inset:0;pointer-events:none;z-index:30;opacity:0;transition:opacity .4s;" +
        "background:radial-gradient(520px circle at var(--mx,50%) var(--my,50%),rgba(255,122,26,.08),rgba(255,247,234,.04) 42%,transparent 68%)";
    document.body.appendChild(glow);

    let raf = 0;
    const onMove = (event: MouseEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        glow.style.setProperty("--mx", `${event.clientX}px`);
        glow.style.setProperty("--my", `${event.clientY}px`);
        glow.style.opacity = "1";
        const card = (event.target as HTMLElement).closest<HTMLElement>(".np-spot");
        document.querySelectorAll<HTMLElement>(".np-spot").forEach((el) => {
          if (el === card) {
            const rect = el.getBoundingClientRect();
            el.style.setProperty("--cx", `${event.clientX - rect.left}px`);
            el.style.setProperty("--cy", `${event.clientY - rect.top}px`);
          }
        });
      });
    };
    const onLeave = () => { glow.style.opacity = "0"; };
    window.addEventListener("mousemove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      glow.remove();
    };
  }, []);
  return null;
}
