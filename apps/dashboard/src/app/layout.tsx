import type { Metadata } from 'next';
import 'leaflet/dist/leaflet.css';
import './globals.css';
import { Providers } from './providers';
import { Footer } from '../components/Footer';

export const metadata: Metadata = {
  title: 'WariPlus — Control Room',
  description: 'AI-driven crowd management, 15-minute predictive breach forecasting, and resilient BLE mesh emergency coordination for the Pandharpur Ashadhi Wari.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-full flex flex-col bg-cream text-ink antialiased">
        <Providers>
          <main className="flex-1 pb-8">
            {children}
          </main>

          <Footer />
        </Providers>
      </body>
    </html>
  );
}
