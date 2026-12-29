import { LegalPage, LegalSection } from "@/components/legal/legal-page";
import { TERMS_VERSION } from "@/lib/legal";

export const metadata = { title: "Termos e Condições — NichoPro" };

export default function Termos() {
  return (
    <LegalPage
      title="Termos e Condições de Uso"
      intro="Estes termos regulam o uso da NichoPro. Ao criar uma conta ou concluir uma compra, você concorda automaticamente com esta versão — o aceite fica registrado com data, hora e versão, sem nenhuma etapa manual."
      version={TERMS_VERSION}
      otherHref="/privacidade"
      otherLabel="a nossa Política de Privacidade"
    >
      <LegalSection title="1. O serviço">
        <p>
          A NichoPro é uma biblioteca de prompts profissionais organizados por
          nicho. Ao assinar, você recebe acesso pessoal e intransferível aos
          comandos da biblioteca durante o período do plano contratado.
        </p>
      </LegalSection>

      <LegalSection title="2. Conta e liberação automática do acesso">
        <p>
          Você não precisa criar uma conta antes de comprar. Ao concluir a
          compra na Kiwify, a sua conta é criada automaticamente com o
          e-mail usado no pagamento, já liberada, e você recebe um e-mail com
          login e senha inicial — sem fluxo manual e sem espera por
          aprovação. Troque a senha inicial no primeiro acesso, em Minha
          conta. Se esquecer a senha, o suporte pode redefinir a senha
          inicial para você entrar e trocá-la.
        </p>
        <p>
          Se você já tiver uma conta com o mesmo e-mail, a compra libera o
          acesso nessa conta existente e você continua entrando com a sua
          senha atual. Você é responsável por manter sua senha em sigilo e por
          tudo o que acontecer na sua conta.
        </p>
      </LegalSection>

      <LegalSection title="3. Planos e pagamento">
        <p>
          Os planos mensal e anual são pagos por meio da plataforma Kiwify
          (Pix ou cartão). O acesso é liberado automaticamente após a
          confirmação do pagamento e permanece ativo enquanto a assinatura
          estiver vigente, até o fim do período já pago.
        </p>
      </LegalSection>

      <LegalSection title="4. Cancelamento, reembolso e chargeback">
        <p>
          Você pode cancelar a assinatura quando quiser, sem multa; nesse
          caso, o acesso continua até o fim do período já pago. Nos primeiros
          7 dias após a compra, é possível solicitar o reembolso integral,
          conforme o Código de Defesa do Consumidor. Em caso de reembolso ou
          chargeback (contestação do pagamento), o acesso é removido
          automaticamente.
        </p>
      </LegalSection>

      <LegalSection title="5. Uso permitido">
        <p>
          Os prompts são para uso no seu próprio negócio. É proibido revender,
          redistribuir, compartilhar publicamente ou disponibilizar o conteúdo
          da biblioteca a terceiros, bem como compartilhar seu login.
        </p>
      </LegalSection>

      <LegalSection title="6. Propriedade intelectual">
        <p>
          Todo o conteúdo da biblioteca (prompts, textos, imagens e identidade
          visual) pertence à NichoPro. As artes que você gerar usando os
          prompts são suas.
        </p>
      </LegalSection>

      <LegalSection title="7. Limitações">
        <p>
          A NichoPro fornece os comandos prontos; a geração das imagens
          acontece na ferramenta de IA escolhida por você. Não garantimos
          resultados comerciais específicos decorrentes do uso dos prompts.
        </p>
      </LegalSection>

      <LegalSection title="8. Privacidade e medição">
        <p>
          O tratamento dos seus dados pessoais, incluindo o uso do Meta Pixel
          para medição de visitas e conversões, está descrito na nossa
          Política de Privacidade, que faz parte destes termos.
        </p>
      </LegalSection>

      <LegalSection title="9. Alterações">
        <p>
          Estes termos podem ser atualizados. Cada versão é identificada pela
          data no topo desta página; mudanças relevantes serão comunicadas no
          site ou por e-mail. O uso contínuo após a atualização significa
          concordância com a nova versão.
        </p>
      </LegalSection>

      <LegalSection title="10. Contato">
        <p>
          Dúvidas sobre estes termos podem ser enviadas pelo canal de suporte
          informado no site.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
