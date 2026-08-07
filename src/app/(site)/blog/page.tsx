import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Calendar, Clock } from 'lucide-react';

import { CTABand } from '@/components/site/CTABand';
import { PageHero } from '@/components/site/PageHero';
import { PostCard } from '@/components/site/Cards';
import { Badge } from '@/components/ui/Badge';
import { Section } from '@/components/ui/Section';
import { prisma } from '@/lib/prisma';
import { formatDate, parseList } from '@/lib/utils';

export const revalidate = 600;

export const metadata: Metadata = {
  title: 'Blog',
  description:
    'Artigos práticos sobre manutenção de fotocopiadoras, gestão de custos de impressão, escolha de equipamento e digitalização de arquivo.',
  alternates: { canonical: '/blog' },
};

export default async function BlogPage() {
  const posts = await prisma.post.findMany({
    where: { published: true },
    orderBy: { publishedAt: 'desc' },
    include: { author: { select: { name: true } } },
  });

  const [featured, ...rest] = posts;

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Blog' }]}
        title="Conhecimento prático sobre impressão"
        description="Escrevemos a partir do que vemos na oficina e nas visitas a clientes. Sem jargão comercial, sem conteúdo escrito para agradar a fabricantes."
      />

      <Section>
        {posts.length === 0 ? (
          <p className="py-16 text-center text-neutral-500">
            Ainda não há artigos publicados. Volte em breve.
          </p>
        ) : (
          <>
            {featured && (
              <article className="card group mb-14 overflow-hidden lg:grid lg:grid-cols-2 lg:items-stretch">
                <Link
                  href={`/blog/${featured.slug}`}
                  className="relative block aspect-[16/10] overflow-hidden bg-cream lg:aspect-auto"
                >
                  {featured.coverUrl && (
                    <Image
                      src={featured.coverUrl}
                      alt=""
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  )}
                </Link>

                <div className="flex flex-col justify-center p-8 sm:p-12">
                  <Badge className="mb-5 w-fit bg-lime-accent text-brand-950 ring-lime-accent-dark/30">
                    Artigo em destaque
                  </Badge>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-500">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" aria-hidden />
                      {formatDate(featured.publishedAt)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" aria-hidden />
                      {featured.readingMinutes} min de leitura
                    </span>
                  </div>

                  <h2 className="mt-4 text-2xl leading-snug font-bold text-brand-950 sm:text-3xl">
                    <Link href={`/blog/${featured.slug}`} className="transition hover:text-brand-700">
                      {featured.title}
                    </Link>
                  </h2>

                  <p className="mt-4 text-[15px] leading-relaxed text-neutral-600">
                    {featured.excerpt}
                  </p>

                  <div className="mt-7 flex flex-wrap gap-2">
                    {parseList(featured.tags).map((tag) => (
                      <Badge key={tag} className="bg-brand-50 text-brand-800 ring-brand-600/15">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </article>
            )}

            {rest.length > 0 && (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {rest.map((post) => (
                  <PostCard key={post.id} {...post} />
                ))}
              </div>
            )}
          </>
        )}
      </Section>

      <CTABand
        title="Tem uma dúvida que gostaria de ver respondida aqui?"
        description="Escreva-nos. Muitos destes artigos nasceram de perguntas que clientes nos fizeram ao telefone."
        primaryLabel="Enviar sugestão"
        primaryHref="/contacto"
      />
    </>
  );
}
