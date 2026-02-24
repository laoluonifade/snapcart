import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'snapcart',
  description: 'AI-powered multi-brand fashion marketplace',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
