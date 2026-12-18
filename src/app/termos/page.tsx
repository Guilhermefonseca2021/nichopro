import Link from "next/link";

export const metadata = { title: "Termos e Condições — NichoPro" };

const sections: [string, string][] = [
  ["1. O serviço", "A NichoPro é uma biblioteca de prompts profissionais organizados por nicho. Ao assinar, você recebe acesso pessoal e intransferível aos comandos da biblioteca durante o período do plano contratado."],
  ["2. Conta e acesso", "Para usar a biblioteca é necessário criar uma conta com e-mail e senha. O acesso aos prompts é liberado após a aprovação do cadastro e a confirmação do pagamento. Você é responsável por manter sua senha em sigilo e por tudo o que acontecer na sua conta."],
  ["3. Planos e pagamento", "Os planos mensal e anual são pagos por meio da plataforma Kiwify (Pix ou cartão). O acesso é liberado após a confirmação do pagamento e permanece ativo enquanto a assinatura estiver vigente."],
  ["4. Cancelamento e reembolso", "Você pode cancelar a assinatura quando quiser, sem multa. Nos primeiros 7 dias após a compra, é possível solicitar o reembolso integral, conforme o Código de Defesa do Consumidor."],
  ["5. Uso permitido", "Os prompts são para uso no seu próprio negócio. É proibido revender, redistribuir, compartilhar publicamente ou disponibilizar o conteúdo da biblioteca a terceiros, bem como compartilhar seu login."],
  ["6. Propriedade intelectual", "Todo o conteúdo da biblioteca (prompts, textos, imagens e identidade visual) pertence à NichoPro. As artes que você gerar usando os prompts são suas."],
  ["7. Limitações", "A NichoPro fornece os comandos prontos; a geração das imagens acontece na ferramenta de IA escolhida por você. Não garantimos resultados comerciais específicos decorrentes do uso dos prompts."],
  ["8. Alterações", "Estes termos podem ser atualizados. Mudanças relevantes serão comunicadas no site ou por e-mail. O uso contínuo após a atualização significa concordância com a nova versão."],
  ["9. Contato", "Dúvidas sobre estes termos podem ser enviadas pelo canal de suporte informado no site."],
];

export default function Termos() {
  return (
    <main className="min-h-screen bg-[#170b24] text-[#fff7ea]">
      <div className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8">
        <Link href="/" className="text-xl font-extrabold tracking-tight">Nicho<span className="text-[#ff7a1a]">Pro</span></Link>
        <h1 className="mt-10 text-3xl font-black tracking-tight sm:text-4xl">Termos e Condições de Uso</h1>
        <p className="mt-3 text-sm text-white/60">Última atualização: dezembro de 2026.</p>
        <div className="mt-10 space-y-8">
          {sections.map(([title, text]) => (
            <section key={title}>
              <h2 className="text-lg font-extrabold">{title}</h2>
              <p className="mt-2 leading-7 text-white/75">{text}</p>
            </section>
          ))}
        </div>
        <p className="mt-12 text-sm text-white/60">Veja também a nossa <Link href="/privacidade" className="font-bold text-[#ffb27a] hover:underline">Política de Privacidade</Link>.</p>
      </div>
    </main>
  );
}
