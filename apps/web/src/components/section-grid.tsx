import type { MarketplaceProduct } from '@/lib/api';
import { ProductCard } from './product-card';

export function SectionGrid({
  title,
  subtitle,
  items,
}: {
  title: string;
  subtitle?: string;
  items: MarketplaceProduct[];
}) {
  return (
    <section className="mb-12">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-charcoal sm:text-[30px]">{title}</h2>
          {subtitle ? <p className="mt-1 text-sm text-charcoal/55">{subtitle}</p> : null}
        </div>
      </div>
      {items.length === 0 ? (
        <div className="empty-state p-10 text-center text-sm text-charcoal/55">
          No products yet. New pieces will appear here soon.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {items.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      )}
    </section>
  );
}
