import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono, Poppins } from 'next/font/google';
import type React from 'react';
import '../index.css';
// Soft UI (neumorphism) design for the landing page and the portals. Must load after index.css.
import '../styles/soft-ui.css';
import Providers from './providers';
import { themeBootScript } from '../context/ThemeContext';
import { introBootScript, liteBootScript } from '../components/landing/introBoot';

// One typeface across the site, self-hosted by next/font (no layout shift, no
// runtime request to Google). Weights: 400 body, 500 UI, 600 titles, 700+ display.
const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-poppins',
  display: 'swap',
});
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' });

export const metadata: Metadata = {
  title: 'HireMe – Skill-Based Recruitment for Job Seekers and Employers',
  description:
    'HireMe matches job seekers and employers on verified skills — AI resume analysis, skill assessments, interview practice and recruitment management in one platform.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // Boot scripts set the theme / intro / lite classes before hydration, hence suppressHydrationWarning.
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`dark scroll-smooth ${poppins.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <script dangerouslySetInnerHTML={{ __html: introBootScript }} />
        <script dangerouslySetInnerHTML={{ __html: liteBootScript }} />
      </head>
      <body className="bg-section-main text-slate-900 dark:text-slate-100 font-sans antialiased overflow-x-hidden min-h-screen">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
