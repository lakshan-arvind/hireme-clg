'use client';

import dynamic from 'next/dynamic';
import type React from 'react';
import { Suspense } from 'react';
import ProtectedRoute from '@/components/routing/ProtectedRoute';
import { useTheme } from '@/context/ThemeContext';

/*
 * The portals and auth screens are interactive client apps (browser storage,
 * camera/mic proctoring, TensorFlow.js), so they render in the browser only.
 */
const Loading = () => (
  <div className="min-h-screen bg-section-main flex items-center justify-center">
    <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
  </div>
);

const LoginPage = dynamic(() => import('@/components/auth/LoginPage'), { ssr: false, loading: Loading });
const RegisterPage = dynamic(() => import('@/components/auth/RegisterPage'), { ssr: false, loading: Loading });
const ResetPasswordPage = dynamic(() => import('@/components/auth/ResetPasswordPage'), { ssr: false, loading: Loading });
const StudentDashboard = dynamic(() => import('@/components/dashboard/StudentDashboard'), { ssr: false, loading: Loading });
const CompanyDashboard = dynamic(() => import('@/components/dashboard/CompanyDashboard'), { ssr: false, loading: Loading });

function Themed({ Component }: { Component: React.ComponentType<{ theme: string; onToggleTheme: () => void }> }) {
  const { theme, toggleTheme } = useTheme();
  return (
    <Suspense fallback={<Loading />}>
      <Component theme={theme} onToggleTheme={toggleTheme} />
    </Suspense>
  );
}

export function LoginScreen() {
  return <Themed Component={LoginPage} />;
}

export function RegisterScreen() {
  return <Themed Component={RegisterPage} />;
}

export function ResetPasswordScreen() {
  return <Themed Component={ResetPasswordPage} />;
}

export function StudentPortal() {
  return (
    <ProtectedRoute requiredRole="student">
      <Themed Component={StudentDashboard} />
    </ProtectedRoute>
  );
}

export function CompanyPortal() {
  return (
    <ProtectedRoute requiredRole="company">
      <Themed Component={CompanyDashboard} />
    </ProtectedRoute>
  );
}
