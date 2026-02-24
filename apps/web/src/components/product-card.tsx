'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Star } from 'lucide-react';
import type { MarketplaceProduct } from '@/lib/api';

export function ProductCard({ product }: { product: MarketplaceProduct }) {
  const price = (product.discountPrice ?? product.price).toLocaleString();
  const [imageSrc, setImageSrc] = useState(
    product.imageUrls[0] || 'https://placehold.co/800x1000/F3F3F3/111111?text=snapcart',
  );

  return (
    <motion.article whileHover={{ y: -2 }} transition={{ duration: 0.2 }} className="product-card">
      <Link href={`/product/${product.id}`}>
        <div className="group relative aspect-[4/5] w-full overflow-hidden">
          <Image
            src={imageSrc}
            alt={product.name}
            fill
            className="product-card-image object-cover transition duration-300 group-hover:scale-[1.03]"
            sizes="(max-width: 768px) 50vw, 20vw"
            onError={() => setImageSrc('https://placehold.co/800x1000/F3F3F3/111111?text=snapcart')}
          />
          <button className="absolute right-3 top-3 rounded-full bg-white/95 p-1.5 text-charcoal shadow-sm">
            <Heart className="size-4" />
          </button>
        </div>
      </Link>
      <div className="px-1 pb-1 pt-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="line-clamp-1 text-sm font-semibold text-charcoal">{product.brand.name}</p>
            <p className="line-clamp-1 text-sm text-charcoal/75">{product.name}</p>
          </div>
          <p className="flex items-center gap-1 text-xs font-medium">
            <Star className="size-3.5 fill-charcoal text-charcoal" />
            {product.rating ?? '4.8'}
          </p>
        </div>
        <p className="mt-1 text-sm font-semibold text-charcoal">₦{price}</p>
      </div>
    </motion.article>
  );
}
