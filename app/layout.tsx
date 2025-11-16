import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Bangers, Rajdhani } from 'next/font/google';

export const metadata: Metadata = {
  title: '90s Battle Anime Energy',
  description: 'Kinetic canvas, film grain, and sharp lines in a DBZ-inspired homage.',
  manifest: '/manifest.json',
  icons: { icon: '/favicon.ico' }
};

export const viewport: Viewport = {
  themeColor: '#0b0b0b',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1
};

const bangers = Bangers({ weight: '400', subsets: ['latin'], variable: '--font-bangers' });
const rajdhani = Rajdhani({ weight: ['400','600','700'], subsets: ['latin'], variable: '--font-rajdhani' });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bangers.variable} ${rajdhani.variable}`}>
      <body>{children}</body>
    </html>
  );
}
