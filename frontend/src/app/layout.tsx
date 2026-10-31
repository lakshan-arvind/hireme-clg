import type { Metadata, Viewport } from 'next';
import type React from 'react';
import '../index.css';
import Providers from './providers';
import { themeBootScript } from '../context/ThemeContext';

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
    <html lang="en" className="dark scroll-smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700;800;900&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap"
        />
      </head>
      <body className="bg-section-main text-slate-900 dark:text-slate-100 font-sans antialiased overflow-x-hidden min-h-screen">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
