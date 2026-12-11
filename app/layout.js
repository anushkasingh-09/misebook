import './globals.css';
import { Inter_Tight, IBM_Plex_Mono } from 'next/font/google';
const sans = Inter_Tight({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-mono', display: 'swap' });
export const metadata = { title: 'MiseBook', description: 'Every dish, sub-recipe and ingredient, exactly as the kitchen writes it.' };
export const viewport = { themeColor: '#E9EDF3', width: 'device-width', initialScale: 1 };
export default function Root({ children }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <div className="scene" aria-hidden="true"><div className="scene__photo" /><div className="scene__veil" /></div>
        {children}
      </body>
    </html>);
}
