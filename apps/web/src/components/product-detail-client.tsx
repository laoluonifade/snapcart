'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { MarketplaceProduct } from '@/lib/api';

export function ProductDetailClient({
  product,
}: {
  product: MarketplaceProduct & { description: string };
}) {
  const colors = useMemo(
    () => Array.from(new Set(product.variants.map((v) => v.color))),
    [product.variants],
  );
  const sizes = useMemo(
    () => Array.from(new Set(product.variants.map((v) => v.size))),
    [product.variants],
  );

  const [selectedColor, setSelectedColor] = useState(colors[0]);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  const variant = product.variants.find(
    (v) => v.color === selectedColor && v.size === selectedSize,
  );

  return (
    <section className="surface grid gap-6 p-6 md:grid-cols-2">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-offwhite">
        <Image src={product.imageUrls[0]} alt={product.name} fill className="object-cover" />
      </div>
      <div>
        <Link
          href={`/${product.brand.slug}`}
          className="text-xs font-semibold uppercase tracking-[0.16em] text-charcoal/55"
        >
          {product.brand.name}
        </Link>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{product.name}</h1>
        <p className="mt-3 text-sm text-charcoal/60">{product.description}</p>
        <p className="mt-5 text-2xl font-semibold">₦{(product.discountPrice ?? product.price).toLocaleString()}</p>

        <div className="mt-6">
          <p className="mb-2 text-sm font-medium">Color</p>
          <div className="flex flex-wrap gap-2">
            {colors.map((color) => (
              <button
                key={color}
                onClick={() => setSelectedColor(color)}
                className={`filter-chip ${selectedColor === color ? '!border-accent !bg-accentSoft !text-accent' : ''}`}
              >
                {color}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <p className="mb-2 text-sm font-medium">Size</p>
          <div className="flex flex-wrap gap-2">
            {sizes.map((size) => {
              const isOut = !product.variants.some(
                (v) => v.size === size && v.color === selectedColor && v.stock > 0,
              );

              return (
                <button
                  key={size}
                  disabled={isOut}
                  onClick={() => setSelectedSize(size)}
                  className={`filter-chip ${selectedSize === size ? '!border-accent !bg-accentSoft !text-accent' : ''} ${isOut ? 'opacity-40' : ''}`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>

        <button
          disabled={!selectedSize || !variant || variant.stock <= 0}
          className="mt-8 w-full rounded-2xl bg-charcoal px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-35"
        >
          {selectedSize ? 'Add to cart' : 'Select a size first'}
        </button>
      </div>
    </section>
  );
}
