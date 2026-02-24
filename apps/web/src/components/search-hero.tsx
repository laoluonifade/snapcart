'use client';

import { motion } from 'framer-motion';
import { Search } from 'lucide-react';

const quickFilters = ['Trending', 'Workwear', 'Street', 'Minimal', 'Night Out', 'Under ₦50k', 'New In'];

export function SearchHero() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="mb-10"
    >
      <div className="surface px-4 py-6 sm:px-8 sm:py-8">
        <div className="mx-auto max-w-4xl">
          <h1 className="text-center text-3xl font-semibold tracking-tight sm:text-5xl">
            Discover fashion on snapcart
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-center text-sm text-charcoal/60 sm:text-base">
            Premium visuals, brand storefronts, and AI-powered shopping in one place.
          </p>

          <div className="search-pill mt-6 flex items-center gap-3 bg-white px-4 py-3 sm:px-5">
            <Search className="size-5 text-charcoal/40" />
            <input
              className="w-full bg-transparent text-sm outline-none placeholder:text-charcoal/40 sm:text-base"
              placeholder="Black oversized hoodie for dinner"
            />
            <button className="rounded-full bg-charcoal px-4 py-2 text-sm font-medium text-white transition hover:opacity-90">
              Search
            </button>
          </div>

          <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
            {quickFilters.map((item) => (
              <button key={item} className="filter-chip whitespace-nowrap">
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
