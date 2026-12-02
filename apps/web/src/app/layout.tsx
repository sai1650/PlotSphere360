import type { Metadata } from 'next';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'PlotSphere AI 360 | Architectural PropTech & Construction Ledger',
  description: 'Enterprise luxury real estate ecosystem uniting developers, buyers, architects, and builders through cadastral mapping, neural concept design, itemized tender contracts, and verified construction evidence.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Inter:wght@300;400;500;600;700&family=Manrope:wght@500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-ivory-50 text-charcoal-900 flex flex-col font-sans selection:bg-forest-700 selection:text-white antialiased">
        {children}
      </body>
    </html>
  );
}
