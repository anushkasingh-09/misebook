import './globals.css';
import { Inter_Tight, IBM_Plex_Mono } from 'next/font/google';
const sans = Inter_Tight({ subsets: ['latin'], variable: '--font-sans' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono' });
export const metadata = { title: 'MiseBook' };
export default function Root({ children }) { return <html lang="en" className={`${sans.variable} ${mono.variable}`}><body>{children}</body></html>; }
