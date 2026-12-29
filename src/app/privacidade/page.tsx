import { LegalPage, LegalSection } from "@/components/legal/legal-page";
import { PRIVACY_VERSION } from "@/lib/legal";

export const metadata = { title: "Política de Privacidade — NichoPro" };

export default function Privacidade() {
  return (
    <LegalPage
      title="Política de Privacidade"
      intro="Esta política explica quais dados a NichoPro coleta, para quê, com quem compartilha e quais são os seus direitos — incluindo, de forma explícita, o uso do Meta Pixel (Facebook) em toda a plataforma."
      version={PRIVACY_VERSION}
      otherHref="/termos"
      otherLabel="os nossos Termos e Condições de Uso"
    >
      <LegalSection title="1. Quais dados coletamos">
        <p>
          Coletamos apenas os dados necessários para o funcionamento do
          serviço: nome, e-mail e senha (armazenada de forma criptografada) no
          cadastro ou na compra, dados de assinatura e pagamento processados
          pela Kiwify e o registro do aceite dos Termos de Uso (data, hora e
          versão). Não coletamos dados sensíveis.
        </p>
      </LegalSection>

      <LegalSection title="2. Para que usamos">
        <p>
          Usamos seus dados para criar e gerenciar sua conta, liberar o acesso
          à biblioteca automaticamente após a compra, enviar o e-mail de
          acesso para você definir a senha, processar a assinatura, enviar
          comunicações sobre o serviço e cumprir obrigações legais. Não
          vendemos nem alugamos seus dados pessoais.
        </p>
      </LegalSection>

      <LegalSection title="3. Base legal (LGPD)">
        <p>
          O tratamento dos seus dados segue a Lei Geral de Proteção de Dados
          (Lei nº 13.709/2018), com base na execução do contrato de assinatura
          e, para a medição de audiência e anúncios descrita na seção 5, no
          legítimo interesse e no seu consentimento ao navegar e usar a
          plataforma.
        </p>
      </LegalSection>

      <LegalSection title="4. Compartilhamento e fornecedores">
        <p>
          Compartilhamos dados apenas com os fornecedores necessários à
          operação, sempre limitados ao necessário para cada finalidade:
          Supabase (autenticação e banco de dados), Kiwify (pagamentos e
          assinaturas e e-mail de acesso), Vercel (hospedagem) e Meta Platforms (medição de visitas e
          conversões, conforme a seção seguinte).
        </p>
      </LegalSection>

      <LegalSection title="5. Meta Pixel, cookies e medição de anúncios">
        <p>
          A NichoPro usa o <strong>Meta Pixel</strong>, uma ferramenta da Meta
          Platforms (Facebook/Instagram), em todas as páginas da plataforma —
          página inicial, entrada, assinatura, termos, privacidade, página de
          confirmação de compra e área do assinante.
        </p>
        <p>
          O Pixel instala cookies de terceiros da Meta no seu navegador e
          envia à Meta eventos de navegação e conversão, como: visualização
          de página (PageView), profundidade de rolagem da página (20%, 50%,
          75% e 100%), visualização de plano, início de checkout, cadastro
          concluído e compra. Esses eventos servem para medir o resultado dos
          nossos anúncios, entender quais páginas funcionam melhor e exibir
          publicidade mais relevante para quem já visitou a NichoPro
          (remarketing).
        </p>
        <p>
          Você pode bloquear ou apagar esses cookies nas configurações do seu
          navegador e gerenciar como a Meta usa seus dados para anúncios nas
          configurações de privacidade da sua conta do Facebook/Instagram. O
          bloqueio não impede o uso da biblioteca, mas pode afetar a medição
          das nossas campanhas.
        </p>
      </LegalSection>

      <LegalSection title="6. Cookies essenciais">
        <p>
          Além dos cookies de medição da seção anterior, usamos cookies
          essenciais para manter você conectado à sua conta com segurança.
          Sem eles, o login não funciona.
        </p>
      </LegalSection>

      <LegalSection title="7. Segurança">
        <p>
          Adotamos medidas técnicas para proteger seus dados, incluindo senhas
          criptografadas, conexão segura (HTTPS), controle de acesso à
          biblioteca por assinatura vigente e verificação de assinatura nos
          eventos de pagamento recebidos da Kiwify.
        </p>
      </LegalSection>

      <LegalSection title="8. Seus direitos">
        <p>
          Você pode, a qualquer momento, solicitar acesso, correção ou
          exclusão dos seus dados pessoais, bem como revogar o consentimento,
          pelo canal de suporte informado no site. Responderemos dentro do
          prazo previsto na LGPD.
        </p>
      </LegalSection>

      <LegalSection title="9. Retenção">
        <p>
          Mantemos seus dados enquanto sua conta estiver ativa e pelo prazo
          necessário para cumprir obrigações legais e fiscais após o
          encerramento. Registros de eventos de pagamento e de e-mails de
          acesso são mantidos para auditoria e prevenção a fraudes.
        </p>
      </LegalSection>

      <LegalSection title="10. Alterações">
        <p>
          Esta política pode ser atualizada. Cada versão é identificada pela
          data no topo desta página; mudanças relevantes serão comunicadas no
          site ou por e-mail.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
