const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api';

export async function fetchJson<T>(path: string): Promise<T> {
  try {
    const response = await fetch(`${API_BASE}${path}`, { next: { revalidate: 60 } });
    if (!response.ok) return fallbackForPath(path) as T;
    return response.json() as Promise<T>;
  } catch {
    return fallbackForPath(path) as T;
  }
}

export type MarketplaceProduct = {
  id: string;
  name: string;
  description: string;
  price: number;
  discountPrice?: number | null;
  imageUrls: string[];
  popularity: number;
  rating?: string;
  brand: { id: string; name: string; slug: string };
  variants: { id: string; size: string; color: string; stock: number }[];
};

const mockProducts: MarketplaceProduct[] = buildMockProducts(50);

function buildMockProducts(count: number): MarketplaceProduct[] {
  const names = [
    'Oversized Hoodie',
    'Tailored Midi Dress',
    'Relaxed Utility Shirt',
    'Minimal Cargo Pants',
    'Structured Blazer',
    'Cropped Knit Top',
    'Everyday Denim',
    'Soft Linen Set',
    'Monochrome Trench',
    'Classic Pleated Skirt',
  ];

  const brands = [
    { id: 'brand-1', name: 'Northline', slug: 'northline' },
    { id: 'brand-2', name: 'Atelier Luna', slug: 'atelier-luna' },
    { id: 'brand-3', name: 'Kai Collective', slug: 'kaicollective' },
    { id: 'brand-4', name: 'Mono Block', slug: 'mono-block' },
    { id: 'brand-5', name: 'House of Elm', slug: 'house-of-elm' },
  ];

  const images = [
    'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1516826957135-700dedea698c?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1464863979621-258859e62245?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=85',
  ];

  const sizes = ['XS', 'S', 'M', 'L', 'XL'];
  const colors = ['Black', 'Navy', 'Cream', 'Olive', 'Cobalt'];

  return Array.from({ length: count }, (_, i) => {
    const brand = brands[i % brands.length];
    const name = `${names[i % names.length]} ${i + 1}`;
    const price = 28000 + (i % 9) * 3500;
    const discountPrice = i % 3 === 0 ? price - 2500 : null;

    return {
      id: `mock-${i + 1}`,
      name,
      description: `${name} designed for modern ready-to-wear wardrobes.`,
      price,
      discountPrice,
      imageUrls: [images[i % images.length]],
      popularity: 100 - (i % 20),
      rating: (4.6 + (i % 4) * 0.1).toFixed(1),
      brand,
      variants: [
        { id: `v-${i + 1}-1`, size: sizes[i % sizes.length], color: colors[i % colors.length], stock: 20 },
        {
          id: `v-${i + 1}-2`,
          size: sizes[(i + 1) % sizes.length],
          color: colors[(i + 1) % colors.length],
          stock: i % 5 === 0 ? 0 : 14,
        },
      ],
    };
  });
}

function fallbackForPath(path: string): unknown {
  if (path.startsWith('/products/trending')) return mockProducts.slice(0, 20);
  if (path.startsWith('/products/new-arrivals')) return mockProducts.slice(10, 30);
  if (path.startsWith('/products/featured')) return mockProducts.slice(20, 40);
  if (path.startsWith('/products/marketplace')) return mockProducts;
  if (path.startsWith('/products/brand')) {
    const slug = new URLSearchParams(path.split('?')[1] ?? '').get('slug');
    return slug ? mockProducts.filter((p) => p.brand.slug === slug) : mockProducts.slice(0, 16);
  }

  if (/^\/products\/[a-zA-Z0-9-]+$/.test(path)) {
    const found = mockProducts.find((p) => p.id === path.split('/').pop()) ?? mockProducts[0];
    return { product: found, related: mockProducts.filter((p) => p.id !== found.id).slice(0, 10) };
  }

  if (path.startsWith('/orders/') && path.endsWith('/tracking')) {
    return {
      orderId: 'order_mock',
      status: 'OUT_FOR_DELIVERY',
      eta: 'Today by 6:00 PM',
      timeline: [
        { label: 'Order Placed', done: true, timestamp: new Date().toISOString() },
        { label: 'Payment Confirmed', done: true, timestamp: new Date().toISOString() },
        { label: 'Preparing', done: true, timestamp: new Date().toISOString() },
        { label: 'Out for Delivery', done: true, timestamp: new Date().toISOString() },
        { label: 'Delivered', done: false },
      ],
      order: {
        subtotal: 43000,
        deliveryFee: 2000,
        total: 45000,
        addressJson: { addressLine1: 'Victoria Island', city: 'Lagos' },
        items: [
          {
            quantity: 1,
            unitPrice: 43000,
            product: { name: mockProducts[0].name, imageUrls: mockProducts[0].imageUrls },
            productVariant: { size: 'M', color: 'Black' },
          },
        ],
      },
    };
  }

  if (path.startsWith('/brands/')) {
    if (path.startsWith('/brands/featured')) {
      return [
        { id: 'brand-1', name: 'Northline', slug: 'northline', description: 'Clean modern streetwear' },
        { id: 'brand-2', name: 'Atelier Luna', slug: 'atelier-luna', description: 'Elegant office essentials' },
        { id: 'brand-3', name: 'Kai Collective', slug: 'kaicollective', description: 'Confident statement pieces' },
        { id: 'brand-4', name: 'Mono Block', slug: 'mono-block', description: 'Minimal monochrome wardrobe' },
        { id: 'brand-5', name: 'House of Elm', slug: 'house-of-elm', description: 'Soft luxury everyday wear' },
      ];
    }

    const slug = path.split('/brands/')[1] ?? 'brand';
    const matched = mockProducts.find((p) => p.brand.slug === slug)?.brand;
    return {
      name: matched?.name ?? slug.replace('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      description: 'Premium ready-to-wear collection.',
    };
  }

  return [];
}
