import { Navbar } from '@/components/navbar';
import { SectionGrid } from '@/components/section-grid';
import { fetchJson, MarketplaceProduct } from '@/lib/api';

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function MarketplacePage({ searchParams }: Props) {
  const params = await searchParams;
  const url = new URLSearchParams();

  for (const key of ['q', 'category', 'brand', 'size', 'color', 'minPrice', 'maxPrice', 'sort']) {
    const value = params[key];
    if (typeof value === 'string') url.set(key, value);
  }

  const products = await fetchJson<MarketplaceProduct[]>(`/products/marketplace?${url.toString()}`);

  return (
    <main className="rtw-shell">
      <Navbar />

      <section className="surface mb-6 p-5 sm:p-6">
        <h1 className="text-3xl font-semibold tracking-tight">Marketplace</h1>
        <p className="mt-2 text-sm text-charcoal/55">Search-first fashion browsing with clean filters.</p>

        <div className="mt-5 flex flex-wrap gap-2">
          {['Category', 'Brand', 'Size', 'Color', 'Price', 'Newest'].map((item) => (
            <button key={item} className="filter-chip">
              {item}
            </button>
          ))}
        </div>
      </section>

      <SectionGrid title="All Products" subtitle="Modern ready-to-wear catalog" items={products} />
    </main>
  );
}
