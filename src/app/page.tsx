import { DepoimentoToaster } from "@/components/depoimento-toaster";
import { Spotlight } from "@/components/spotlight";
import { SmoothScroll } from "@/components/smooth-scroll";
import { LandingHeader } from "@/components/landing/landing-header";
import { Hero } from "@/components/landing/hero";
import { ExemplosSection } from "@/components/landing/exemplos-section";
import { AntesDepoisSection } from "@/components/landing/antes-depois-section";
import { ComoFuncionaSection } from "@/components/landing/como-funciona-section";
import { NichosSection } from "@/components/landing/nichos-section";
import { ProvasSociaisSection } from "@/components/landing/provas-sociais-section";
import { NovidadesSection } from "@/components/landing/novidades-section";
import { PlanosSection } from "@/components/landing/planos-section";
import { FaqSection } from "@/components/landing/faq-section";
import { CtaSection } from "@/components/landing/cta-section";
import { LandingFooter } from "@/components/landing/landing-footer";

export default function Home() {
  return (
    <div className="np-landing min-h-screen overflow-x-clip bg-ink text-cream">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-cream focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-ink"
      >
        Pular para o conteúdo
      </a>

      <SmoothScroll />
      <Spotlight />

      <div className="bg-orange px-4 py-2 text-center text-[11px] font-bold uppercase tracking-[0.14em] text-ink sm:text-xs">
        Novos comandos toda semana · Coleções de datas comemorativas
      </div>

      <LandingHeader />

      <main id="conteudo">
        <Hero />
        <ExemplosSection />
        <AntesDepoisSection />
        <ComoFuncionaSection />
        <NichosSection />
        <ProvasSociaisSection />
        <NovidadesSection />
        <PlanosSection />
        <FaqSection />
        <CtaSection />
      </main>

      <LandingFooter />
      <DepoimentoToaster />
    </div>
  );
}
