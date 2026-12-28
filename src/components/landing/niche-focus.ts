export function focusNiche(slug: string) {
  const target = document.getElementById(`nicho-${slug}`);
  if (!target) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const top = target.getBoundingClientRect().top + window.scrollY - 96;
  window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });

  target.classList.remove("np-target");
  // Força o navegador a recalcular o estilo para a animação reiniciar.
  void target.offsetWidth;
  target.classList.add("np-target");
  window.setTimeout(() => target.classList.remove("np-target"), 2600);
}
