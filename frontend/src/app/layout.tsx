import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono, Lora, Poppins } from 'next/font/google';
import type React from 'react';
import '../index.css';
import Providers from './providers';
import { themeBootScript } from '../context/ThemeContext';

// Self-hosted by next/font: no layout shift and no request to Google at runtime.
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const poppins = Poppins({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-poppins',
  display: 'swap',
});
const lora = Lora({ subsets: ['latin'], style: ['italic'], weight: ['500', '600'], variable: '--font-lora', display: 'swap' });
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
    // The boot script sets the theme class before hydration, hence suppressHydrationWarning.
    <html
      lang="en"
      className={`dark scroll-smooth ${inter.variable} ${poppins.variable} ${lora.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className="bg-section-main text-slate-900 dark:text-slate-100 font-sans antialiased overflow-x-hidden min-h-screen">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
