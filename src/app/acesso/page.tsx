import Link from "next/link";

/**
 * Página de acesso do comprador — destino do link no e-mail/entrega
 * da Kiwify. A conta já nasce liberada com a senha fixa inicial;
 * quem não tiver conta cria com o mesmo e-mail da compra.
 *
 * A compra já está registrada no nosso banco pelo webhook
 * (kiwify_entitlements, por e-mail). Aqui o comprador cria a conta com
 * o MESMO e-mail da compra e o acesso é liberado automaticamente no
 * cadastro — sem aprovação manual e sem e-mail nosso.
 */
export default function AcessoPage() {
  return (
    <main className="min-h-screen bg-[#170b24] px-5 py-14 text-[#fff7ea]">
      <div className="mx-auto max-w-2xl">
        <p className="text-3xl font-black">
          Nicho<span className="text-[#ff7a1a]">Pro</span>
        </p>

        <div className="mt-12 rounded-3xl border-2 border-[#ff7a1a]/70 bg-white/[0.05] p-7 sm:p-9">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#ffb27a]">
            Compra confirmada
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
            Seu acesso já está liberado
          </h1>
          <p className="mt-4 leading-7 text-white/75">
            Entre com o <strong className="text-[#ffb27a]">e-mail usado na
            compra</strong> e a senha inicial que veio no e-mail da Kiwify.
            Ainda não tem conta? Crie aqui com esse mesmo e-mail que o
            acesso é liberado na hora.
          </p>
          <ol className="mt-6 space-y-3 leading-7 text-white/80">
            <li>
              <strong className="text-[#ffb27a]">1.</strong> Toque em
              &ldquo;Entrar na NichoPro&rdquo; abaixo.
            </li>
            <li>
              <strong className="text-[#ffb27a]">2.</strong> Login é o
              e-mail do pagamento; a senha inicial está no e-mail da
              Kiwify.
            </li>
            <li>
              <strong className="text-[#ffb27a]">3.</strong> Troque a senha
              em Minha conta e copie o comando do seu nicho.
            </li>
          </ol>

          <Link
            href="/entrar"
            className="mt-8 flex justify-center rounded-2xl bg-[#ff7a1a] px-6 py-4 text-base font-black text-[#2a1400] shadow-lg shadow-[#ff7a1a]/25 transition hover:brightness-110"
          >
            Entrar na NichoPro
          </Link>
          <p className="mt-6 text-sm leading-6 text-white/55">
            Já tinha conta com esse e-mail? O acesso foi liberado nela:{" "}
            <Link href="/entrar" className="font-bold text-[#ffb27a] underline">
              entre com a sua senha atual
            </Link>
            . Criou a conta com outro e-mail ou algo não liberou? Fale com o
            suporte pelo site informando o e-mail da compra.
          </p>
        </div>
      </div>
    </main>
  );
}
