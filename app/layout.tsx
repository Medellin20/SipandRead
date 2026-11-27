import './globals.css';
import { SiteAmbience } from '@/components/site-ambience';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Sip & Read — Saison 2',
  description: 'Le Chapitre Supérieur · Cotonou · 19 décembre 2026',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className={inter.className}>
        <SiteAmbience />
        {children}
      </body>
    </html>
  );
}
