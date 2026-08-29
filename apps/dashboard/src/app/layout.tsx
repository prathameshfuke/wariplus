import type { Metadata } from 'next';
import './globals.css';
import { SunsetStripe } from '../components/SunsetStripe';

export const metadata: Metadata = {
  title: 'WariPlus — वारी संचालन केंद्र • Crowd Control & Predictive Dispatch',
  description: 'AI-driven crowd management, 15-minute predictive breach forecasting, and resilient BLE mesh emergency coordination for the Pandharpur Ashadhi Wari.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="mr" className="h-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-full flex flex-col bg-surface text-ink antialiased">
        <main className="flex-1 pb-8">
          {children}
        </main>

        {/* Signature Brand Sunset Stripe closing band from design.md */}
        <SunsetStripe height="6px" />

        {/* Footer in design.md footer-cream */}
        <footer className="bg-cream text-ink border-t border-beige-deep py-6 px-4">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <div className="flex items-center space-x-2">
              <span className="font-bold text-ink">WariPlus वारी संचालन प्रणाली</span>
              <span className="text-muted">|</span>
              <span className="text-steel">महाराष्ट्र शासन व वारी समन्वय समिती • Govt of Maharashtra Joint Initiative</span>
            </div>
            <div className="flex items-center space-x-4 text-steel">
              <span>Predictive ML: Gradient Boosting Δ15</span>
              <span>Mesh: BLE Multi-Hop</span>
              <span className="text-primary font-mono">v1.0.0</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
