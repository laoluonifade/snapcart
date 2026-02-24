'use client';

import { Grid3X3, Heart, Home, ShoppingCart, Tag, User } from 'lucide-react';

const items = [
  { icon: Home, active: false },
  { icon: Grid3X3, active: true },
  { icon: ShoppingCart, active: false },
  { icon: Tag, active: false },
  { icon: Heart, active: false },
];

export function LeftRail() {
  return (
    <aside className="fixed left-4 top-32 z-20 hidden w-10 flex-col items-center gap-8 rounded-2xl bg-white/80 py-4 shadow-sm backdrop-blur md:flex">
      <div className="flex size-8 items-center justify-center rounded-full bg-accent text-white">↻</div>
      {items.map((item, i) => (
        <button
          key={i}
          className={`flex size-9 items-center justify-center rounded-xl transition ${
            item.active ? 'bg-charcoal text-white' : 'text-charcoal/45 hover:bg-offwhite hover:text-charcoal'
          }`}
        >
          <item.icon className="size-5" />
        </button>
      ))}
      <button className="mt-auto flex size-9 items-center justify-center rounded-xl text-charcoal/45 hover:bg-offwhite hover:text-charcoal">
        <User className="size-5" />
      </button>
      <p className="pb-1 text-xs text-charcoal/50">Sign in</p>
    </aside>
  );
}
