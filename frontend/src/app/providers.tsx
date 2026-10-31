'use client';

import type React from 'react';
import ErrorBoundary from '../components/ErrorBoundary';
import SessionGuard from '../components/routing/SessionGuard';
import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <SessionGuard />
          {children}
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
