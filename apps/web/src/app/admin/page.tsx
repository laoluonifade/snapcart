'use client';

import { motion } from 'framer-motion';

export default function AdminPage() {
  return (
    <main className="rtw-shell">
      <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="surface mx-auto mt-8 max-w-5xl p-8">
        <h1 className="text-3xl font-semibold tracking-tight">snapcart Admin Control</h1>
        <p className="mt-2 text-sm text-charcoal/60">Platform approvals, orders, and growth controls.</p>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl bg-offwhite p-5">
            <h2 className="text-lg font-semibold">Admin Login</h2>
            <form className="mt-4 space-y-3">
              <input className="w-full rounded-xl border border-charcoal/10 px-4 py-3" placeholder="Email" />
              <input className="w-full rounded-xl border border-charcoal/10 px-4 py-3" placeholder="Password" type="password" />
              <button className="w-full rounded-xl bg-charcoal px-4 py-3 text-white">Sign in</button>
            </form>
          </div>
          <div className="rounded-2xl bg-offwhite p-5">
            <h2 className="text-lg font-semibold">Control Tools</h2>
            <ul className="mt-4 space-y-2 text-sm text-charcoal/70">
              <li>Approve or suspend merchants</li>
              <li>View total platform revenue</li>
              <li>Monitor all orders</li>
              <li>Manage featured products</li>
            </ul>
          </div>
        </div>
      </motion.section>
    </main>
  );
}
