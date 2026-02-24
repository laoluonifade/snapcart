import { Navbar } from '@/components/navbar';
import { SectionGrid } from '@/components/section-grid';
import { fetchJson, MarketplaceProduct } from '@/lib/api';
import Image from 'next/image';

export default async function MerchantStorefront({
  params,
}: {
  params: Promise<{ merchantSlug: string }>;
}) {
  const { merchantSlug } = await params;

  const [brand, products] = await Promise.all([
    fetchJson<{ name: string; description?: string; logoUrl?: string }>(`/brands/${merchantSlug}`),
    fetchJson<MarketplaceProduct[]>(`/products/brand?slug=${merchantSlug}`),
  ]);

  return (
    <main className="rtw-shell">
      <Navbar />
      <section className="surface mb-8 p-7 sm:p-10">
        <div className="mb-4">
          {brand.logoUrl ? (
            <div className="relative size-14 overflow-hidden rounded-full border border-charcoal/10">
              <Image src={brand.logoUrl} alt={brand.name} fill className="object-cover" />
            </div>
          ) : null}
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-charcoal/45">Brand Storefront</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-charcoal sm:text-5xl">{brand.name}</h1>
        <p className="mt-3 max-w-2xl text-sm text-charcoal/60 sm:text-base">
          {brand.description ?? 'Minimal, premium-ready collection from this fashion house.'}
        </p>
      </section>
      <SectionGrid title="Collection" subtitle="Shop this brand only" items={products} />
    </main>
  );
}
