import Link from 'next/link';

const categories = [
  { name: 'Women', color: 'bg-slate-500', image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80' },
  { name: 'Men', color: 'bg-blue-700', image: 'https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&w=800&q=80' },
  { name: 'Beauty', color: 'bg-pink-500', image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80' },
  { name: 'Accessories', color: 'bg-indigo-700', image: 'https://images.unsplash.com/photo-1576053139778-7e32f2ae3cfd?auto=format&fit=crop&w=800&q=80' },
  { name: 'Streetwear', color: 'bg-amber-500', image: 'https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=800&q=80' },
  { name: 'Home', color: 'bg-orange-500', image: 'https://images.unsplash.com/photo-1616627781431-23b776aad2a3?auto=format&fit=crop&w=800&q=80' },
  { name: 'Fitness', color: 'bg-emerald-500', image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80' },
  { name: 'Footwear', color: 'bg-sky-700', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80' },
];

export function CategoryMosaic() {
  return (
    <section className="surface mb-10 p-4 sm:p-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((category) => (
          <Link
            key={category.name}
            href={`/marketplace?category=${encodeURIComponent(category.name.toLowerCase())}`}
            className={`group relative h-28 overflow-hidden rounded-2xl ${category.color}`}
          >
            <img src={category.image} alt={category.name} className="h-full w-full object-cover opacity-45 transition group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/25 to-black/10" />
            <p className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-semibold text-white">
              {category.name}
            </p>
          </Link>
        ))}
      </div>
      <div className="mt-4 flex justify-center">
        <button className="rounded-full border border-charcoal/15 bg-white px-4 py-2 text-sm font-medium">More</button>
      </div>
    </section>
  );
}
