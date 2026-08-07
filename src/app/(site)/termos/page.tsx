import type { Metadata } from 'next';

import { PageHero } from '@/components/site/PageHero';
import { Section } from '@/components/ui/Section';
import { siteConfig } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Termos e condições',
  description:
    'Termos e condições de utilização do site e do portal do cliente da EJPR — Especialistas em Fotocopiadoras e Impressoras.',
  alternates: { canonical: '/termos' },
};

const SECTIONS = [
  {
    title: '1. Objecto',
    body: [
      `Os presentes termos regulam a utilização do sítio ${siteConfig.url} e do portal do cliente disponibilizado pela ${siteConfig.legalName}. A utilização do site implica a aceitação integral destes termos.`,
    ],
  },
  {
    title: '2. Informação do catálogo',
    body: [
      'As descrições, fichas técnicas e imagens dos produtos são apresentadas a título informativo. As especificações podem sofrer alterações por parte dos fabricantes sem aviso prévio.',
      'Os preços indicados, quando existem, não constituem proposta contratual vinculativa. Todas as propostas comerciais são formalizadas por escrito e têm validade indicada.',
      'A disponibilidade de stock indicada no catálogo é indicativa e confirmada no momento da encomenda.',
    ],
  },
  {
    title: '3. Pedidos de orçamento e de assistência',
    body: [
      'O envio de um pedido através do site não constitui, por si só, celebração de contrato. Constitui um pedido de proposta, que a EJPR analisará e a que responderá em prazo razoável.',
      'Os prazos de resposta indicados no site são estimativas para pedidos gerais. Prazos garantidos (SLA) aplicam-se exclusivamente a clientes com contrato de manutenção ou aluguer em vigor, nos termos aí definidos.',
    ],
  },
  {
    title: '4. Portal do cliente',
    body: [
      'O acesso ao portal é pessoal e intransmissível. As credenciais são atribuídas pela EJPR a pedido do cliente.',
      'O utilizador é responsável pela confidencialidade da sua senha e por toda a actividade realizada com as suas credenciais. Deve comunicar-nos de imediato qualquer utilização não autorizada.',
      'A EJPR reserva-se o direito de suspender acessos em caso de utilização indevida, tentativa de acesso a dados de terceiros ou incumprimento contratual.',
      'Os conteúdos do portal — histórico de intervenções, dados de equipamentos e documentos — destinam-se exclusivamente ao cliente titular e não podem ser divulgados a terceiros sem autorização.',
    ],
  },
  {
    title: '5. Assistente virtual',
    body: [
      'O assistente virtual disponibilizado no site fornece respostas automáticas com base numa base de conhecimento própria. As respostas têm carácter informativo e orientador.',
      'Não substituem o diagnóstico de um técnico nem constituem compromisso contratual. Em caso de dúvida sobre uma avaria, contacte a nossa equipa.',
    ],
  },
  {
    title: '6. Propriedade intelectual',
    body: [
      'Os conteúdos deste site — textos, imagens, estrutura, código e identidade visual — são propriedade da EJPR ou por si licenciados, e estão protegidos pela legislação aplicável.',
      'É permitida a consulta e a impressão para uso pessoal. Qualquer reprodução, distribuição ou utilização comercial carece de autorização escrita prévia.',
      'As marcas de fabricantes referidas no catálogo pertencem aos respectivos titulares e são usadas apenas para identificar os produtos assistidos e comercializados.',
    ],
  },
  {
    title: '7. Limitação de responsabilidade',
    body: [
      'A EJPR envida os melhores esforços para manter a informação do site correcta e actualizada, mas não garante a ausência total de erros ou omissões.',
      'A EJPR não se responsabiliza por danos resultantes de intervenções realizadas pelo cliente ou por terceiros nos equipamentos, com base em guias de resolução de problemas publicados neste site. Esses guias descrevem verificações simples e seguras; qualquer intervenção que exija abertura ou desmontagem do equipamento deve ser feita por técnico qualificado.',
      'A disponibilidade do site e do portal pode ser interrompida para manutenção ou por motivos alheios ao nosso controlo.',
    ],
  },
  {
    title: '8. Garantias dos equipamentos',
    body: [
      'Os equipamentos vendidos beneficiam da garantia do fabricante, nos termos e prazos por este definidos, complementada pela assistência local da EJPR.',
      'A garantia não cobre danos resultantes de má utilização, instabilidade eléctrica, utilização de consumíveis manifestamente inadequados ou intervenções realizadas por terceiros não autorizados.',
    ],
  },
  {
    title: '9. Lei aplicável e foro',
    body: [
      'Os presentes termos regem-se pela lei angolana. Para a resolução de litígios emergentes da sua interpretação ou aplicação será competente o foro da Comarca de Luanda, com renúncia expressa a qualquer outro.',
    ],
  },
  {
    title: '10. Contacto',
    body: [
      `Para questões relacionadas com estes termos, contacte-nos por ${siteConfig.contact.email} ou pelo telefone ${siteConfig.contact.phones[0]}.`,
    ],
  },
];

export default function TermsPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Termos e condições' }]}
        title="Termos e condições"
        description="Condições de utilização do site, do catálogo e do portal do cliente da EJPR."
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
