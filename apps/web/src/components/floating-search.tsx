'use client';

import { Search } from 'lucide-react';

export function FloatingSearch() {
  return (
    <div className="fixed bottom-6 left-1/2 z-20 hidden w-[min(740px,calc(100vw-40px))] -translate-x-1/2 rounded-full border border-charcoal/10 bg-white p-2 shadow-xl md:block">
      <div className="flex items-center gap-3 rounded-full px-4 py-2">
        <Search className="size-5 text-charcoal/40" />
        <input
          placeholder="What are you shopping for today?"
          className="w-full bg-transparent text-sm outline-none placeholder:text-charcoal/45"
        />
        <button className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white">→</button>
      </div>
    </div>
  );
}
