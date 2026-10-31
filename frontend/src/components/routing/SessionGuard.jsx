'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { AUTH_FORBIDDEN_EVENT } from '../../services/authSessionEvents';

/** Signs the tab out and returns to sign-in when the API rejects the session. */
export default function SessionGuard() {
  const { logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const onForbidden = (event) => {
      const message = event.detail?.message || 'Your session does not have access to this action.';
      logout();
      router.replace(`/auth?notice=${encodeURIComponent(message)}`);
    };
    window.addEventListener(AUTH_FORBIDDEN_EVENT, onForbidden);
    return () => window.removeEventListener(AUTH_FORBIDDEN_EVENT, onForbidden);
  }, [logout, router]);

  return null;
}
