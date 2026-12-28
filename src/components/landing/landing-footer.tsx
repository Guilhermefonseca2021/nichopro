import Link from "next/link";
import { Logo } from "@/components/logo";
import { homeNiches as niches } from "@/lib/landing";

export function LandingFooter() {
  return (
    <footer className="border-t border-cream/10">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.2fr_0.7fr_1fr]">
        <div>
          <Link href="/" aria-label="NichoPro, início" className="inline-flex items-center gap-2.5">
            <Logo size={36} />
            <span className="text-xl font-extrabold tracking-tight text-cream">
              Nicho<span className="text-orange">Pro</span>
            </span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/60">
            Prompts profissionais de IA para transformar a foto do seu produto
            em design nível agência.
          </p>
        </div>

        <nav aria-label="Navegação do rodapé" className="text-sm">
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-cream/50">
            Navegação
          </h2>
          <ul className="mt-4 space-y-2.5 text-cream/75">
            <li>
              <a href="#exemplos" className="transition hover:text-cream">
                Exemplos
              </a>
            </li>
            <li>
              <a href="#como-funciona" className="transition hover:text-cream">
                Como funciona
              </a>
            </li>
            <li>
              <a href="#nichos" className="transition hover:text-cream">
                Nichos
              </a>
            </li>
            <li>
              <Link href="/assinar" className="transition hover:text-cream">
                Planos e assinatura
              </Link>
            </li>
            <li>
              <Link href="/entrar" className="transition hover:text-cream">
                Entrar
              </Link>
            </li>
          </ul>
        </nav>

        <div className="text-sm">
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-cream/50">
            Especialidades
          </h2>
          <p className="mt-4 leading-7 text-cream/70">
            {niches.map((niche) => niche.name).join(" · ")}
          </p>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-5 py-5 text-xs text-cream/50 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>NichoPro — Sua foto. Design nível agência.</p>
          <p className="flex gap-5">
            <Link href="/termos" className="transition hover:text-cream">
              Termos e Condições
            </Link>
            <Link href="/privacidade" className="transition hover:text-cream">
              Política de Privacidade
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
