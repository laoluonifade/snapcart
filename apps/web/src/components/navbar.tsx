import Link from 'next/link';

const topTabs = [
  { label: 'Women', href: '/marketplace?gender=women' },
  { label: 'Men', href: '/marketplace?gender=men' },
  { label: 'Unisex', href: '/marketplace?gender=unisex' },
];

export function Navbar() {
  return (
    <header className="glass-surface mb-6 rounded-[24px] px-4 py-3 sm:px-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
        <div className="flex size-9 items-center justify-center rounded-xl bg-charcoal text-xs font-semibold text-white">
            SC
        </div>
        <Link href="/" className="text-base font-semibold tracking-tight text-charcoal sm:text-lg">
            snapcart
        </Link>
        </div>

        <nav className="hidden items-center gap-1 rounded-full bg-white p-1 sm:flex">
          {topTabs.map((tab) => (
            <Link
              key={tab.label}
              href={tab.href}
              className="rounded-full px-4 py-2 text-sm font-medium text-charcoal/75 transition hover:bg-offwhite hover:text-charcoal"
            >
              {tab.label}
            </Link>
          ))}
        </nav>

        <Link
          href="/marketplace"
          className="rounded-full border border-charcoal/10 bg-white px-4 py-2 text-sm font-medium text-charcoal/75 transition hover:text-charcoal"
        >
          Browse
        </Link>
      </div>
    </header>
  );
}
