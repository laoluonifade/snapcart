import { Navbar } from '@/components/navbar';
import { fetchJson } from '@/lib/api';
import Image from 'next/image';

type TrackingResponse = {
  orderId: string;
  status: string;
  eta: string;
  timeline: Array<{ label: string; done: boolean; timestamp?: string }>;
  order: {
    subtotal: number;
    deliveryFee: number;
    total: number;
    addressJson: Record<string, string>;
    items: Array<{
      quantity: number;
      unitPrice: number;
      product: { name: string; imageUrls: string[] };
      productVariant: { size: string; color: string };
    }>;
  };
};

export default async function TrackingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await fetchJson<TrackingResponse>(`/orders/${id}/tracking`);

  return (
    <main className="rtw-shell">
      <Navbar />
      <section className="surface mb-6 p-6">
        <h1 className="text-3xl font-semibold tracking-tight">Order Tracking</h1>
        <p className="mt-2 text-sm text-charcoal/60">ETA: {data.eta}</p>

        <div className="mt-6 grid gap-3">
          {data.timeline.map((step) => (
            <div key={step.label} className="flex items-center gap-3 rounded-xl bg-offwhite p-3">
              <div className={`size-3 rounded-full ${step.done ? 'bg-accent' : 'bg-charcoal/20'}`} />
              <p className="text-sm font-medium">{step.label}</p>
              <p className="ml-auto text-xs text-charcoal/50">{step.timestamp ?? '-'}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="surface p-6">
        <h2 className="text-xl font-semibold">Order Summary</h2>
        <div className="mt-4 space-y-3">
          {data.order.items.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between rounded-xl bg-offwhite p-3">
              <div className="flex items-center gap-3">
                <div className="relative size-14 overflow-hidden rounded-lg">
                  <Image src={item.product.imageUrls[0]} alt={item.product.name} fill className="object-cover" />
                </div>
                <div>
                <p className="text-sm font-medium">{item.product.name}</p>
                <p className="text-xs text-charcoal/55">
                  {item.productVariant.size} / {item.productVariant.color} x {item.quantity}
                </p>
                </div>
              </div>
              <p className="text-sm font-semibold">₦{(item.unitPrice * item.quantity).toLocaleString()}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 space-y-1 text-sm">
          <p>Subtotal: ₦{data.order.subtotal.toLocaleString()}</p>
          <p>Delivery: ₦{data.order.deliveryFee.toLocaleString()}</p>
          <p className="font-semibold">Total: ₦{data.order.total.toLocaleString()}</p>
          <p className="pt-2 text-charcoal/60">
            Delivery address: {Object.values(data.order.addressJson).filter(Boolean).join(', ')}
          </p>
        </div>
      </section>
    </main>
  );
}
