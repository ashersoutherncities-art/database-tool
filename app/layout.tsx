import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SCE Database Tool',
  description: 'Southern Cities Enterprises - Subcontractors, Vendors & Lenders Database',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
