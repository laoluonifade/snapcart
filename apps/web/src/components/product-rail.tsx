import type { MarketplaceProduct } from '@/lib/api';
import { ProductCard } from './product-card';

export function ProductRail({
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
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-charcoal">{title}</h2>
          {subtitle ? <p className="mt-1 text-sm text-charcoal/55">{subtitle}</p> : null}
        </div>
      </div>

      <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-2">
        {items.map((item) => (
          <div key={item.id} className="w-[240px] min-w-[240px] sm:w-[260px] sm:min-w-[260px]">
            <ProductCard product={item} />
          </div>
        ))}
      </div>
    </section>
  );
}
