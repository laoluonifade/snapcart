import Link from 'next/link';

export function FeaturedBrands({
  brands,
}: {
  brands: Array<{ id: string; name: string; slug: string; description?: string | null }>;
}) {
  return (
    <section className="mb-12">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-charcoal sm:text-[30px]">Featured Brands</h2>
          <p className="mt-1 text-sm text-charcoal/55">Discover top fashion storefronts</p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {brands.map((brand) => (
          <Link
            key={brand.id}
            href={`/${brand.slug}`}
            className="surface block rounded-2xl p-5 transition hover:-translate-y-0.5"
          >
            <p className="text-lg font-semibold tracking-tight">{brand.name}</p>
            <p className="mt-1 line-clamp-2 text-sm text-charcoal/55">
              {brand.description ?? 'Premium ready-to-wear collection.'}
            </p>
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-charcoal/40">
              Open storefront
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
