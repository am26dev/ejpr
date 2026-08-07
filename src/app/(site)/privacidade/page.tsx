import type { Metadata } from 'next';

import { PageHero } from '@/components/site/PageHero';
import { Section } from '@/components/ui/Section';
import { siteConfig } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Política de privacidade',
  description:
    'Como a EJPR recolhe, utiliza e protege os dados pessoais dos visitantes do site e dos clientes do portal.',
  alternates: { canonical: '/privacidade' },
};

const SECTIONS = [
  {
    title: '1. Responsável pelo tratamento',
    body: [
      `O responsável pelo tratamento dos dados pessoais recolhidos através deste site é a ${siteConfig.legalName}, com morada em ${siteConfig.contact.address}, ${siteConfig.contact.city}, ${siteConfig.contact.country}.`,
      `Para qualquer questão relacionada com dados pessoais, contacte-nos através de ${siteConfig.contact.email} ou pelo telefone ${siteConfig.contact.phones[0]}.`,
    ],
  },
  {
    title: '2. Que dados recolhemos',
    body: [
      'Recolhemos apenas os dados necessários para responder aos seus pedidos e prestar os serviços contratados:',
      '• Dados de contacto que nos fornece nos formulários: nome, e-mail, telefone, empresa e o conteúdo da mensagem.',
      '• Dados do pedido de orçamento ou de assistência: volume de impressão, marca, modelo e número de série do equipamento, descrição do problema.',
      '• Dados de conta, para clientes com acesso ao portal: nome, e-mail, cargo, telefone e a organização a que pertencem.',
      '• Registo de utilização do portal: pedidos de assistência, mensagens trocadas, equipamentos associados e histórico de intervenções.',
      '• Conversas com o assistente virtual, guardadas para melhorar as respostas e identificar perguntas sem resposta.',
    ],
  },
  {
    title: '3. Para que utilizamos os dados',
    body: [
      '• Responder a pedidos de contacto, orçamento e assistência técnica.',
      '• Executar os contratos de venda, aluguer, manutenção e outsourcing.',
      '• Gerir o portal do cliente e o sistema de tickets de assistência.',
      '• Enviar a newsletter, quando a subscreve expressamente.',
      '• Cumprir obrigações legais, nomeadamente fiscais e contabilísticas.',
      'Não utilizamos os seus dados para publicidade de terceiros nem os vendemos a quem quer que seja.',
    ],
  },
  {
    title: '4. Fundamento legal',
    body: [
      'O tratamento assenta, consoante o caso, na execução de um contrato ou de diligências pré-contratuais, no seu consentimento (newsletter), no cumprimento de obrigações legais e no nosso interesse legítimo em responder a pedidos e melhorar o serviço.',
    ],
  },
  {
    title: '5. Durante quanto tempo conservamos os dados',
    body: [
      '• Mensagens de contacto e pedidos de orçamento: até 24 meses após o último contacto.',
      '• Dados contratuais e de facturação: pelo prazo legalmente exigido em matéria fiscal.',
      '• Contas do portal e histórico de tickets: enquanto a relação comercial se mantiver, e até 12 meses após o seu termo.',
      '• Subscrições da newsletter: até que cancele a subscrição.',
      '• Conversas com o assistente virtual: até 12 meses.',
    ],
  },
  {
    title: '6. Com quem partilhamos',
    body: [
      'Não partilhamos dados pessoais com terceiros para fins comerciais. Podemos recorrer a prestadores de serviços — alojamento, transporte de mercadorias e serviços de comunicação — que tratam dados por nossa conta e apenas na medida do necessário.',
      'Podemos ainda comunicar dados a autoridades públicas quando legalmente obrigados.',
    ],
  },
  {
    title: '7. Segurança',
    body: [
      'As senhas do portal são guardadas com algoritmos de derivação criptográfica (bcrypt) e nunca em texto simples. O acesso às áreas reservadas exige autenticação e está limitado por perfil de utilizador.',
      'As sessões têm validade limitada e podem ser revogadas. Os acessos a dados de clientes por parte da nossa equipa ficam registados.',
    ],
  },
  {
    title: '8. Os seus direitos',
    body: [
      'Pode solicitar, a qualquer momento, o acesso aos seus dados, a sua rectificação, o apagamento, a limitação do tratamento, a portabilidade e a oposição ao tratamento.',
      `Para exercer qualquer destes direitos, escreva para ${siteConfig.contact.email}. Respondemos no prazo máximo de 30 dias.`,
    ],
  },
  {
    title: '9. Cookies e armazenamento local',
    body: [
      'Utilizamos um cookie estritamente necessário para manter a sessão iniciada nas áreas reservadas. Sem ele, o portal e o back-office não funcionam.',
      'O assistente virtual guarda no seu navegador um identificador anónimo, para manter o fio da conversa entre visitas. Não é usado para publicidade e pode ser eliminado limpando os dados do navegador.',
      'Não utilizamos cookies de publicidade nem de seguimento comportamental de terceiros.',
    ],
  },
  {
    title: '10. Alterações a esta política',
    body: [
      'Esta política pode ser actualizada sempre que se justifique. A data da última actualização é indicada no fim da página. Alterações relevantes serão comunicadas aos clientes com conta no portal.',
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Política de privacidade' }]}
        title="Política de privacidade"
        description="Explicamos de forma directa que dados recolhemos, para que servem, durante quanto tempo os guardamos e que direitos tem sobre eles."
      />

      <Section>
        <div className="mx-auto max-w-3xl">
          <div className="space-y-10">
            {SECTIONS.map((section) => (
              <section key={section.title}>
                <h2 className="text-xl font-bold text-brand-950">{section.title}</h2>
                <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-neutral-700">
                  {section.body.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <p className="mt-12 border-t border-neutral-200 pt-8 text-sm text-neutral-500">
            Última actualização: Agosto de 2026.
          </p>
        </div>
      </Section>
    </>
  );
}
