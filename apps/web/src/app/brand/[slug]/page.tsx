import { Navbar } from '@/components/navbar';
import { SectionGrid } from '@/components/section-grid';
import { fetchJson, MarketplaceProduct } from '@/lib/api';

export default async function BrandStorefront({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [brand, products] = await Promise.all([
    fetchJson<{ name: string; description?: string }>(`/brands/${slug}`),
    fetchJson<MarketplaceProduct[]>(`/products/brand?slug=${slug}`),
  ]);

  return (
    <main className="rtw-shell">
      <Navbar />
      <section className="surface mb-8 p-7 sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-charcoal/45">Brand Storefront</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-charcoal sm:text-5xl">{brand.name}</h1>
        <p className="mt-3 max-w-2xl text-sm text-charcoal/60 sm:text-base">
          {brand.description ?? 'Minimal, premium-ready collection from this fashion house.'}
        </p>
      </section>
      <SectionGrid title="Collection" subtitle="Available pieces from this brand" items={products} />
    </main>
  );
}
