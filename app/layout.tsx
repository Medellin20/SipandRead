import './globals.css';
import { SiteAmbience } from '@/components/site-ambience';
import type { Metadata } from 'next';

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
      <body>
        <SiteAmbience />
        {children}
      </body>
    </html>
  );
}
