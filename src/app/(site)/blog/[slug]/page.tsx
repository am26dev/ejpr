import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Clock, User } from 'lucide-react';

import { CTABand } from '@/components/site/CTABand';
import { PageHero } from '@/components/site/PageHero';
import { PostCard } from '@/components/site/Cards';
import { Badge } from '@/components/ui/Badge';
import { Section } from '@/components/ui/Section';
import { prisma } from '@/lib/prisma';
import { siteConfig } from '@/lib/site';
import { formatDate, parseList } from '@/lib/utils';

export const revalidate = 600;

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const posts = await prisma.post.findMany({ where: { published: true }, select: { slug: true } });
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.post.findUnique({ where: { slug } });
  if (!post) return { title: 'Artigo não encontrado' };

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt?.toISOString(),
      images: post.coverUrl ? [post.coverUrl] : undefined,
    },
  };
}

/**
 * Apresenta o conteúdo do artigo.
 *
 * Os artigos são escritos no CMS com marcação mínima (`## título` e parágrafos).
 * Convertemos para elementos React em vez de injectar HTML: sendo conteúdo
 * editável, `dangerouslySetInnerHTML` abriria caminho a XSS armazenado.
 */
function ArticleBody({ content }: { content: string }) {
  const blocks = content.split('\n').filter((line) => line.trim());

  return (
    <div className="prose-ejpr">
      {blocks.map((block, index) => {
        if (block.startsWith('## ')) {
          return <h2 key={index}>{block.slice(3)}</h2>;
        }
        if (block.startsWith('### ')) {
          return <h3 key={index}>{block.slice(4)}</h3>;
        }
        if (/^[•\-*]\s/.test(block)) {
          return (
            <ul key={index}>
              <li>{renderInline(block.replace(/^[•\-*]\s/, ''))}</li>
            </ul>
          );
        }
        return <p key={index}>{renderInline(block)}</p>;
      })}
    </div>
  );
}

/** Converte **negrito** em <strong>, mantendo o resto como texto. */
function renderInline(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((segment, index) =>
    segment.startsWith('**') && segment.endsWith('**') ? (
      <strong key={index}>{segment.slice(2, -2)}</strong>
    ) : (
      <span key={index}>{segment}</span>
    ),
  );
}

export default async function PostPage({ params }: Params) {
  const { slug } = await params;

  const post = await prisma.post.findUnique({
    where: { slug },
    include: { author: { select: { name: true } } },
  });
  if (!post || !post.published) notFound();

  const related = await prisma.post.findMany({
    where: { published: true, NOT: { id: post.id } },
    orderBy: { publishedAt: 'desc' },
    take: 3,
  });

  const tags = parseList(post.tags);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt?.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    image: post.coverUrl ?? undefined,
    author: { '@type': 'Organization', name: siteConfig.legalName },
    publisher: { '@type': 'Organization', name: siteConfig.legalName },
  };

  return (
    <>
      <script
        type="application/ld+json"
        // Metadados do artigo, gerados a partir de campos do CMS.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <PageHero crumbs={[{ label: 'Blog', href: '/blog' }, { label: post.title }]} title={post.title}>
        <div className="flex flex-wrap items-center gap-5 text-sm text-neutral-400">
          <span className="inline-flex items-center gap-2">
            <Calendar className="h-4 w-4" aria-hidden />
            {formatDate(post.publishedAt)}
          </span>
          <span className="inline-flex items-center gap-2">
            <Clock className="h-4 w-4" aria-hidden />
            {post.readingMinutes} min de leitura
          </span>
          {post.author && (
            <span className="inline-flex items-center gap-2">
              <User className="h-4 w-4" aria-hidden />
              {post.author.name}
            </span>
          )}
        </div>
      </PageHero>

      <Section>
        <div className="mx-auto max-w-3xl">
          {post.coverUrl && (
            <div className="relative mb-12 aspect-[16/9] overflow-hidden rounded-3xl">
              <Image
                src={post.coverUrl}
                alt=""
                fill
                priority
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-cover"
              />
            </div>
          )}

          <p className="mb-10 border-l-4 border-lime-accent pl-5 text-lg leading-relaxed text-neutral-700 italic">
            {post.excerpt}
          </p>

          <ArticleBody content={post.content} />

          {tags.length > 0 && (
            <div className="mt-12 flex flex-wrap items-center gap-2 border-t border-neutral-200 pt-8">
              <span className="mr-1 text-sm font-medium text-neutral-500">Temas:</span>
              {tags.map((tag) => (
                <Badge key={tag} className="bg-brand-50 text-brand-800 ring-brand-600/15">
                  {tag}
                </Badge>
              ))}
            </div>
          )}

          <Link
            href="/blog"
            className="mt-10 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 transition hover:text-brand-900"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Voltar ao blog
          </Link>
        </div>
      </Section>

      {related.length > 0 && (
        <Section className="bg-cream">
          <h2 className="text-2xl font-bold text-brand-950">Continuar a ler</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {related.map((item) => (
              <PostCard key={item.id} {...item} />
            ))}
          </div>
        </Section>
      )}

      <CTABand />
    </>
  );
}
