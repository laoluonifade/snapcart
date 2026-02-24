import { Navbar } from '@/components/navbar';
import { SearchHero } from '@/components/search-hero';
import { ProductRail } from '@/components/product-rail';
import { FeaturedBrands } from '@/components/featured-brands';
import { LeftRail } from '@/components/left-rail';
import { CategoryMosaic } from '@/components/category-mosaic';
import { FloatingSearch } from '@/components/floating-search';
import { fetchJson, MarketplaceProduct } from '@/lib/api';

export default async function HomePage() {
  const [trending, arrivals, featured, brands] = await Promise.all([
    fetchJson<MarketplaceProduct[]>('/products/trending'),
    fetchJson<MarketplaceProduct[]>('/products/new-arrivals'),
    fetchJson<MarketplaceProduct[]>('/products/featured'),
    fetchJson<Array<{ id: string; name: string; slug: string; description?: string | null }>>('/brands/featured'),
  ]);

  return (
    <>
      <LeftRail />
      <main className="rtw-shell md:pl-16">
        <Navbar />
        <SearchHero />
        <CategoryMosaic />
        <ProductRail title="Popular This Week" subtitle="Most saved pieces" items={trending} />
        <ProductRail title="New Arrivals" subtitle="Fresh drops from top brands" items={arrivals} />
        <ProductRail title="Editors' Picks" subtitle="Handpicked premium looks" items={featured} />
        <FeaturedBrands brands={brands} />
      </main>
      <FloatingSearch />
    </>
  );
}
