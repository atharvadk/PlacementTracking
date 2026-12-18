import { useEffect } from 'react';
import { useAppSelector, useAppDispatch } from '../hooks/redux';
import { logout } from '../store/features/auth/authSlice';
import toast from 'react-hot-toast';

export function AuthErrorHandler() {
  const dispatch = useAppDispatch();
  const { error, isAuthenticated } = useAppSelector((state) => state.auth);
  const { error: companiesError } = useAppSelector((state) => state.companies);
  const { error: dashboardError } = useAppSelector((state) => state.dashboard);

  useEffect(() => {
    if (error && !isAuthenticated) {
      toast.error(error, { id: 'auth-error' });
      dispatch(logout());
    }
  }, [error, isAuthenticated, dispatch]);

  useEffect(() => {
    if (companiesError) {
      toast.error(companiesError, { id: 'companies-error' });
    }
  }, [companiesError]);

  useEffect(() => {
    if (dashboardError) {
      toast.error(dashboardError, { id: 'dashboard-error' });
    }
  }, [dashboardError]);

  return null;
}