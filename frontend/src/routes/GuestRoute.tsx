import { Navigate, Outlet } from 'react-router-dom';
import { isTokenExpired } from '@/lib/jwt';
import { useAppSelector } from '@/store/hooks';

export function GuestRoute() {
  const { isAuthenticated, token } = useAppSelector((state) => state.auth);

  if (isAuthenticated && token && !isTokenExpired(token)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

