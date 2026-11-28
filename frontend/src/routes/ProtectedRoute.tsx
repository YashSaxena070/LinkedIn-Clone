import { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { isTokenExpired } from '@/lib/jwt';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { clearSession } from '@/store/slices/authSlice';

export function ProtectedRoute() {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const { isAuthenticated, token } = useAppSelector((state) => state.auth);
  const expired = Boolean(token && isTokenExpired(token));

  useEffect(() => {
    if (expired) {
      dispatch(clearSession());
    }
  }, [dispatch, expired]);

  if (!isAuthenticated || !token || expired) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
