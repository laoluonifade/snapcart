'use client';

import { motion } from 'framer-motion';

export default function MerchantPage() {
  return (
    <main className="rtw-shell">
      <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="surface mx-auto mt-8 max-w-5xl p-8">
        <h1 className="text-3xl font-semibold tracking-tight">snapcart Merchant Portal</h1>
        <p className="mt-2 text-sm text-charcoal/60">Manage your storefront, products, orders, and inventory.</p>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl bg-offwhite p-5">
            <h2 className="text-lg font-semibold">Merchant Login</h2>
            <form className="mt-4 space-y-3">
              <input className="w-full rounded-xl border border-charcoal/10 px-4 py-3" placeholder="Email" />
              <input className="w-full rounded-xl border border-charcoal/10 px-4 py-3" placeholder="Password" type="password" />
              <button className="w-full rounded-xl bg-charcoal px-4 py-3 text-white">Sign in</button>
            </form>
          </div>
          <div className="rounded-2xl bg-offwhite p-5">
            <h2 className="text-lg font-semibold">snapcart Studio</h2>
            <ul className="mt-4 space-y-2 text-sm text-charcoal/70">
              <li>Add and edit products</li>
              <li>Upload product images to S3</li>
              <li>Manage size and color inventory</li>
              <li>View and update orders</li>
            </ul>
          </div>
        </div>
      </motion.section>
    </main>
  );
}
