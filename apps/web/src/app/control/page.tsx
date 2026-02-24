export default function ControlPage() {
  return (
    <main className="rtw-shell">
      <section className="rounded-2xl bg-white p-8 shadow-card">
        <h1 className="text-3xl font-semibold tracking-tight">snapcart Control</h1>
        <p className="mt-3 text-sm text-charcoal/60">
          Platform admin panel for brand approval, suspension, revenue oversight, and feature curation.
        </p>
        <div className="mt-8 space-y-4">
          <div className="rounded-2xl border border-charcoal/10 p-4">
            <p className="text-sm font-medium">Pending Brands</p>
            <p className="mt-1 text-xs text-charcoal/55">Approve new applicants before storefront activation.</p>
          </div>
          <div className="rounded-2xl border border-charcoal/10 p-4">
            <p className="text-sm font-medium">Revenue Dashboard</p>
            <p className="mt-1 text-xs text-charcoal/55">Track GMV, paid orders, and settlement health.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
