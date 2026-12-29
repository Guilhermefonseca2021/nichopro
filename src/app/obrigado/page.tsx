"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { Logo } from "@/components/logo";
import { trackMeta } from "@/lib/meta-pixel";

/**
 * Página de retorno pós-compra: é para cá que a Kiwify redireciona depois
 * do pagamento (configurar em cada produto: página de obrigado /
 * redirecionamento pós-compra).
 *
 * URLs por plano (para o Pixel registrar o Purchase com valor):
 *   mensal: https://nichopro.com.br/obrigado?plano=mensal
 *   anual:  https://nichopro.com.br/obrigado?plano=anual
 * Sem ?plano=, a página funciona igual, só não dispara Purchase com valor.
 */
const VALORES: Record<string, { nome: string; valor: number }> = {
  mensal: { nome: "Plano Mensal", valor: 29.9 },
  anual: { nome: "Plano Anual", valor: 197 },
};

function ObrigadoContent() {
  const searchParams = useSearchParams();
  const plano = searchParams.get("plano") ?? "";
  const purchaseSent = useRef(false);

  useEffect(() => {
    const info = VALORES[plano];
    if (!info || purchaseSent.current) return;
    // Uma vez por sessão/aba: recarregar a página não duplica a compra.
    const key = `nichopro-purchase-${plano}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    purchaseSent.current = true;
    trackMeta("Purchase", {
      content_name: info.nome,
      content_ids: [plano],
      content_type: "product",
      value: info.valor,
      currency: "BRL",
      num_items: 1,
    });
  }, [plano]);

  return (
    <main className="min-h-screen bg-[#170b24] text-[#fff7ea]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_top,rgba(120,50,207,0.28),transparent_65%)]"
      />
      <div className="relative mx-auto w-full max-w-xl px-5 py-12 sm:py-16">
        <Link href="/" className="flex items-center gap-3">
          <Logo size={44} />
          <span className="text-2xl font-black tracking-tight">
            Nicho<span className="text-[#ff7a1a]">Pro</span>
          </span>
        </Link>

        <div className="mt-14 rounded-3xl border-2 border-[#ff7a1a]/70 bg-white/[0.05] p-7 sm:p-9">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#ffb27a]">
            Compra confirmada
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
            Seu acesso já está liberado
          </h1>
          <p className="mt-4 leading-7 text-white/75">
            A liberação é automática: sua conta já foi criada e liberada.
            O e-mail da Kiwify traz o link de acesso — login é o e-mail da
            compra e a senha inicial está naquela mensagem.
          </p>
          <ol className="mt-6 space-y-3 leading-7 text-white/80">
            <li>
              <strong className="text-[#ffb27a]">1.</strong> Abra o e-mail
              da Kiwify no e-mail usado na compra.
            </li>
            <li>
              <strong className="text-[#ffb27a]">2.</strong> Entre com o
              e-mail da compra e a senha inicial da mensagem.
            </li>
            <li>
              <strong className="text-[#ffb27a]">3.</strong> Troque a senha
              em Minha conta e copie o comando do seu nicho.
            </li>
          </ol>
          <p className="mt-6 text-sm leading-6 text-white/55">
            Já tinha conta com esse e-mail? O acesso foi liberado nela: é só
            entrar com a sua senha atual. Algo não liberou? Fale com o suporte
            pelo site informando o e-mail da compra.
          </p>
          <Link
            href="/entrar"
            className="mt-8 flex justify-center rounded-2xl bg-[#ff7a1a] px-6 py-4 text-base font-black text-[#2a1400] shadow-lg shadow-[#ff7a1a]/25 transition hover:brightness-110"
          >
            Ir para o login
          </Link>
        </div>

        <p className="mt-6 text-center text-sm text-white/50">
          Ao comprar, você concorda com os{" "}
          <Link href="/termos" className="font-bold text-[#ffb27a] hover:underline">
            Termos de Uso
          </Link>{" "}
          e a{" "}
          <Link href="/privacidade" className="font-bold text-[#ffb27a] hover:underline">
            Política de Privacidade
          </Link>
          .
        </p>
      </div>
    </main>
  );
}

export default function ObrigadoPage() {
  return (
    <Suspense>
      <ObrigadoContent />
    </Suspense>
  );
}
