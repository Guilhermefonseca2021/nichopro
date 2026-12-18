import Link from "next/link";

export const metadata = { title: "Política de Privacidade — NichoPro" };

const sections: [string, string][] = [
  ["1. Quais dados coletamos", "Coletamos apenas os dados necessários para o funcionamento do serviço: nome, e-mail e senha (armazenada de forma criptografada) no cadastro, e dados de assinatura e pagamento processados pela Kiwify. Não coletamos dados sensíveis."],
  ["2. Para que usamos", "Usamos seus dados para criar e gerenciar sua conta, liberar o acesso à biblioteca, processar a assinatura, enviar comunicações sobre o serviço e cumprir obrigações legais. Não vendemos nem alugamos seus dados pessoais."],
  ["3. Base legal (LGPD)", "O tratamento dos seus dados segue a Lei Geral de Proteção de Dados (Lei nº 13.709/2018), com base na execução do contrato de assinatura e no seu consentimento ao criar a conta."],
  ["4. Compartilhamento", "Compartilhamos dados apenas com os fornecedores necessários à operação: Supabase (autenticação e banco de dados), Kiwify (pagamentos) e Vercel (hospedagem), sempre limitados ao necessário para cada finalidade."],
  ["5. Cookies", "Usamos apenas cookies essenciais para manter você conectado à sua conta. Não usamos cookies de rastreamento publicitário."],
  ["6. Segurança", "Adotamos medidas técnicas para proteger seus dados, incluindo senhas criptografadas, conexão segura (HTTPS) e controle de acesso à biblioteca por aprovação e pagamento."],
  ["7. Seus direitos", "Você pode, a qualquer momento, solicitar acesso, correção ou exclusão dos seus dados pessoais, bem como revogar o consentimento, pelo canal de suporte informado no site. Responderemos dentro do prazo previsto na LGPD."],
  ["8. Retenção", "Mantemos seus dados enquanto sua conta estiver ativa e pelo prazo necessário para cumprir obrigações legais e fiscais após o encerramento."],
  ["9. Alterações", "Esta política pode ser atualizada. Mudanças relevantes serão comunicadas no site ou por e-mail."],
];

export default function Privacidade() {
  return (
    <main className="min-h-screen bg-[#170b24] text-[#fff7ea]">
      <div className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8">
        <Link href="/" className="text-xl font-extrabold tracking-tight">Nicho<span className="text-[#ff7a1a]">Pro</span></Link>
        <h1 className="mt-10 text-3xl font-black tracking-tight sm:text-4xl">Política de Privacidade</h1>
        <p className="mt-3 text-sm text-white/60">Última atualização: dezembro de 2026.</p>
        <div className="mt-10 space-y-8">
          {sections.map(([title, text]) => (
            <section key={title}>
              <h2 className="text-lg font-extrabold">{title}</h2>
              <p className="mt-2 leading-7 text-white/75">{text}</p>
            </section>
          ))}
        </div>
        <p className="mt-12 text-sm text-white/60">Veja também os nossos <Link href="/termos" className="font-bold text-[#ffb27a] hover:underline">Termos e Condições de Uso</Link>.</p>
      </div>
    </main>
  );
}
