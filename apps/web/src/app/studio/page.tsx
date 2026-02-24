export default function StudioPage() {
  return (
    <main className="rtw-shell">
      <section className="rounded-2xl bg-white p-8 shadow-card">
        <h1 className="text-3xl font-semibold tracking-tight">snapcart Studio</h1>
        <p className="mt-3 text-sm text-charcoal/60">
          Brand dashboard for product uploads, inventory by size/color, and fulfillment management.
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-offwhite p-4">
            <p className="text-xs uppercase text-charcoal/50">Products</p>
            <p className="mt-2 text-2xl font-semibold">128</p>
          </div>
          <div className="rounded-2xl bg-offwhite p-4">
            <p className="text-xs uppercase text-charcoal/50">Orders</p>
            <p className="mt-2 text-2xl font-semibold">47</p>
          </div>
          <div className="rounded-2xl bg-offwhite p-4">
            <p className="text-xs uppercase text-charcoal/50">Low Stock</p>
            <p className="mt-2 text-2xl font-semibold text-red-500">6</p>
          </div>
        </div>
      </section>
    </main>
  );
}
