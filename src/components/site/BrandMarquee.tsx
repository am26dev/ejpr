import { Container } from '@/components/ui/Section';

/**
 * Faixa contínua com as marcas assistidas. A lista é duplicada porque a
 * animação desloca o conteúdo em -50%: com uma única cópia haveria um salto
 * visível ao reiniciar o ciclo.
 */
export function BrandMarquee({ brands }: { brands: Array<{ id: string; name: string }> }) {
  if (brands.length === 0) return null;
  const loop = [...brands, ...brands];

  return (
    <section className="border-y border-neutral-200 bg-white py-10">
      <Container>
        <p className="mb-7 text-center text-xs font-semibold tracking-widest text-neutral-500 uppercase">
          Assistimos e fornecemos as principais marcas do mercado
        </p>
      </Container>

      <div className="relative overflow-hidden">
        {/* Esbatimento nas extremidades para a faixa não terminar abruptamente. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-white to-transparent"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-white to-transparent"
        />

        <div className="animate-marquee flex w-max items-center gap-14 px-7">
          {loop.map((brand, index) => (
            <span
              key={`${brand.id}-${index}`}
              aria-hidden={index >= brands.length}
              className="font-display text-xl font-bold whitespace-nowrap text-neutral-400 transition hover:text-brand-800 sm:text-2xl"
            >
              {brand.name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
