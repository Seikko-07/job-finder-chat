import type { Metadata } from 'next';
import { Schibsted_Grotesk } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

const font = Schibsted_Grotesk({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Job Finder Chat',
  description: 'Ask in plain words and find remote jobs that accept people in your country.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  // Some browser extensions add their own attributes to <html> before React starts. suppressHydrationWarning tells
  // React to accept them on this one tag. It hides nothing inside the page.
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={font.className}>{children}</body>
    </html>
  );
}
