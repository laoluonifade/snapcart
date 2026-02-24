import { Navbar } from '@/components/navbar';
import { ProductDetailClient } from '@/components/product-detail-client';
import { SectionGrid } from '@/components/section-grid';
import { fetchJson, MarketplaceProduct } from '@/lib/api';

type ProductDetail = {
  product: MarketplaceProduct & { description: string };
  related: MarketplaceProduct[];
};

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await fetchJson<ProductDetail>(`/products/${id}`);

  return (
    <main className="rtw-shell">
      <Navbar />
      <ProductDetailClient product={data.product} />
      <div className="mt-10">
        <SectionGrid title="Related products" items={data.related} />
      </div>
    </main>
  );
}
