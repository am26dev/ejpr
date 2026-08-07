import type { Metadata } from 'next';
import Link from 'next/link';
import { AlertTriangle, Bot, Headset, LifeBuoy, MessageSquare, Phone, Ticket } from 'lucide-react';

import { PageHero } from '@/components/site/PageHero';
import { FaqAccordion } from '@/components/site/FaqAccordion';
import { SupportForm } from '@/components/forms/SupportForm';
import { ButtonLink } from '@/components/ui/Button';
import { Section, SectionHeading } from '@/components/ui/Section';
import { prisma } from '@/lib/prisma';
import { WHATSAPP_LINK, siteConfig } from '@/lib/site';

export const revalidate = 600;

export const metadata: Metadata = {
  title: 'Centro de suporte',
  description:
    'Abra um pedido de assistência técnica para a sua fotocopiadora ou impressora, consulte guias de resolução de problemas e fale com a equipa técnica da EJPR.',
  alternates: { canonical: '/suporte' },
};

const CHANNELS = [
  {
    icon: Ticket,
    title: 'Portal do cliente',
    text: 'A via mais rápida para clientes com conta. O pedido fica associado ao equipamento, com SLA e histórico.',
    action: { label: 'Entrar no portal', href: '/entrar' },
  },
  {
    icon: Phone,
    title: 'Telefone',
    text: `Atendimento directo em horário de expediente. ${siteConfig.contact.phones[0]}`,
    action: { label: 'Ligar agora', href: `tel:${siteConfig.contact.phones[0].replace(/\s/g, '')}` },
  },
  {
    icon: MessageSquare,
    title: 'WhatsApp',
    text: 'Envie a descrição e uma fotografia do erro. Muitas situações resolvem-se sem deslocação.',
    action: { label: 'Abrir WhatsApp', href: WHATSAPP_LINK },
  },
  {
    icon: Bot,
    title: 'Assistente virtual',
    text: 'Disponível 24 horas por dia para diagnóstico inicial e encaminhamento. Canto inferior direito do ecrã.',
    action: null,
  },
];

const TROUBLESHOOTING = [
  {
    problem: 'O equipamento não liga',
    steps: [
      'Confirme que o cabo de alimentação está bem ligado dos dois lados.',
      'Teste a tomada com outro aparelho — falhas de energia parciais são comuns.',
      'Verifique se o interruptor principal (normalmente na lateral ou atrás) está na posição de ligado.',
      'Se nada acender depois destes passos, é avaria eléctrica: abra um pedido e não insista.',
    ],
  },
  {
    problem: 'O papel encrava repetidamente',
    steps: [
      'Retire o papel encravado puxando no sentido do percurso, nunca ao contrário.',
      'Confirme que o papel está seco — humidade é a causa número um em Luanda.',
      'Ajuste as guias da gaveta: devem tocar nas folhas sem as apertar.',
      'Não ultrapasse a marca de altura máxima da gaveta.',
      'Se persistir, os rolos de alimentação estão gastos — substituição rápida e barata.',
    ],
  },
  {
    problem: 'A impressão sai clara ou desbotada',
    steps: [
      'Retire o cartucho de toner e agite-o horizontalmente algumas vezes.',
      'Volte a colocá-lo e imprima uma página de teste.',
      'Verifique nas definições se não está activado o modo de poupança de toner.',
      'Se melhorar mas voltar a piorar, o toner está a acabar — encomende reposição.',
    ],
  },
  {
    problem: 'Aparecem riscos ou manchas nas páginas',
    steps: [
      'Imprima a página de teste do próprio equipamento (não a partir do computador).',
      'Se o defeito aparecer também aí, o problema é do equipamento.',
      'Riscos verticais na mesma posição indicam tambor gasto ou resíduo no percurso.',
      'Toner que se solta ao passar o dedo indica fusor degradado.',
      'Fotografe a página e anexe-a ao pedido — acelera muito o diagnóstico.',
    ],
  },
  {
    problem: 'O computador não encontra a impressora em rede',
    steps: [
      'Confirme que o equipamento está ligado e sem mensagens de erro no painel.',
      'Imprima a página de configuração de rede a partir do painel para ver o endereço IP.',
      'Verifique se o computador está na mesma rede (com ou sem fios pode diferir).',
      'Reinicie o serviço de impressão do computador ou reinstale o driver.',
      'Se o IP mudou, é sinal de que o equipamento não tem endereço fixo — nós configuramos.',
    ],
  },
];

export default async function SupportPage() {
  const faqs = await prisma.faq.findMany({
    where: { published: true, category: { in: ['Assistência técnica', 'Resolução de problemas'] } },
    orderBy: { order: 'asc' },
  });

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Suporte' }]}
        title="Centro de suporte técnico"
        description="Equipamento com problemas? Comece pelos guias de resolução — muitas situações resolvem-se em minutos. Se não bastar, abra um pedido e a nossa equipa trata do resto."
      >
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="#pedido" variant="accent" size="lg">
            Abrir pedido de assistência
          </ButtonLink>
          <ButtonLink
            href="/portal/tickets"
            variant="outline"
            size="lg"
            className="border-white/25 bg-transparent text-white hover:border-lime-accent hover:bg-transparent hover:text-lime-accent"
          >
            Consultar os meus pedidos
          </ButtonLink>
        </div>
      </PageHero>

      <Section>
        <SectionHeading
          align="split"
          eyebrow="Canais de apoio"
          title="Fale connosco pelo canal que lhe for mais prático"
          description="Todos os pedidos são registados e acompanhados. Nenhuma chamada se perde entre departamentos."
        />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CHANNELS.map((channel) => (
            <div key={channel.title} className="card flex flex-col p-7">
              <channel.icon className="h-8 w-8 text-brand-700" aria-hidden />
              <h3 className="mt-5 text-base font-bold text-brand-950">{channel.title}</h3>
              <p className="mt-2.5 flex-1 text-sm leading-relaxed text-neutral-600">
                {channel.text}
              </p>
              {channel.action && (
                <a
                  href={channel.action.href}
                  className="mt-5 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-brand-700 underline underline-offset-4 transition hover:text-brand-900"
                >
                  {channel.action.label}
                </a>
              )}
            </div>
          ))}
        </div>
      </Section>

      <Section className="bg-cream">
        <SectionHeading
          align="split"
          eyebrow="Resolução de problemas"
          title="Guias rápidos antes de chamar o técnico"
          description="Escritos pela nossa equipa a partir das situações que mais aparecem. Seguir estes passos resolve uma parte significativa das chamadas — e, quando não resolve, dá-nos informação útil."
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {TROUBLESHOOTING.map((guide) => (
            <div key={guide.problem} className="card p-7">
              <h3 className="flex items-start gap-2.5 text-base font-bold text-brand-950">
                <LifeBuoy className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden />
                {guide.problem}
              </h3>
              <ol className="mt-5 space-y-3">
                {guide.steps.map((step, index) => (
                  <li key={step} className="flex gap-3 text-sm leading-relaxed text-neutral-700">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-800">
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>

        <div className="mt-8 flex gap-3.5 rounded-3xl border border-amber-200 bg-amber-50 p-7">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden />
          <p className="text-sm leading-relaxed text-amber-900">
            <strong className="font-semibold">Não force nem desmonte.</strong> Puxar papel encravado
            no sentido contrário ao percurso, ou abrir tampas com o equipamento ligado, transforma
            frequentemente um problema simples numa reparação cara. Na dúvida, pare e contacte-nos.
          </p>
        </div>
      </Section>

      <Section id="pedido">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="Novo pedido"
              title="Abrir um pedido de assistência"
              description="Preencha o formulário e entramos em contacto para confirmar os dados e agendar a intervenção."
            />

            <div className="mt-8 rounded-3xl bg-brand-950 p-8 text-white">
              <Headset className="h-8 w-8 text-lime-accent" aria-hidden />
              <h3 className="mt-5 text-lg font-bold">Já é cliente com contrato?</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-neutral-300">
                Abra o pedido no portal do cliente: fica associado ao equipamento, com o SLA do seu
                contrato aplicado automaticamente e histórico completo de intervenções.
              </p>
              <ButtonLink href="/portal/tickets/novo" variant="accent" size="md" className="mt-6">
                Abrir no portal
              </ButtonLink>
            </div>

            <p className="mt-6 text-sm leading-relaxed text-neutral-600">
              Sem credenciais de acesso?{' '}
              <Link href="/contacto" className="font-medium text-brand-700 underline">
                Peça-nos o acesso
              </Link>{' '}
              — é gratuito para todos os clientes.
            </p>
          </div>

          <div className="card p-8 sm:p-10">
            <SupportForm />
          </div>
        </div>
      </Section>

      {faqs.length > 0 && (
        <Section className="bg-cream">
          <SectionHeading
            align="center"
            eyebrow="Perguntas frequentes"
            title="Dúvidas comuns sobre assistência"
          />
          <div className="mx-auto mt-12 max-w-3xl">
            <FaqAccordion items={faqs} />
          </div>
          <p className="mt-8 text-center text-sm text-neutral-600">
            Procura outra coisa?{' '}
            <Link href="/faq" className="font-medium text-brand-700 underline">
              Ver todas as perguntas frequentes
            </Link>
          </p>
        </Section>
      )}
    </>
  );
}
