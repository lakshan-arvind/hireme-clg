import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getDashboardPath } from '../../services/mockAuth';
import { AUTH_FORBIDDEN_EVENT } from '../../services/authSessionEvents';

function portalPrefixForRole(role) {
  switch (role) {
    case 'student':
      return '/student';
    case 'company':
      return '/dashboard/company';
    case 'academician':
      return '/dashboard/academician';
    case 'institution':
      return '/institution';
    case 'admin':
      return '/admin';
    default:
      return `/dashboard/${role}`;
  }
}

function isPathAllowedForRole(pathname, role) {
  const prefix = portalPrefixForRole(role);
  if (role === 'student') return pathname.startsWith('/student');
  if (role === 'admin') return pathname.startsWith('/admin');
  if (role === 'institution') return pathname.startsWith('/institution');
  return pathname.startsWith(prefix);
}

/**
 * Keeps SPA routes aligned with the active session (multi-tab login, role switches).
 */
export default function AuthPortalSync() {
  const { user, isLoading, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoading || !user?.role) return;
    const path = location.pathname;
    if (path.startsWith('/auth') || path === '/') return;
    if (!isPathAllowedForRole(path, user.role)) {
      navigate(getDashboardPath(user.role), { replace: true });
    }
  }, [user?.role, user?.id, isLoading, location.pathname, navigate]);

  useEffect(() => {
    const onForbidden = (event) => {
      const message = event.detail?.message || 'Your session does not have access to this action.';
      logout();
      navigate('/auth', {
        replace: true,
        state: { authNotice: message },
      });
    };
    window.addEventListener(AUTH_FORBIDDEN_EVENT, onForbidden);
    return () => window.removeEventListener(AUTH_FORBIDDEN_EVENT, onForbidden);
  }, [logout, navigate]);

  return null;
}
