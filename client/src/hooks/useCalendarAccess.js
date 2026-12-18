import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';

export const googleAuthUrl = `${(import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '')}/auth/google`;

export function useCalendarAccess() {
  const [connected, setConnected] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/calendar/access');
      setConnected(response.data.connected === true);
      setError(null);
    } catch (err) {
      setConnected(false);
      setError(err.response?.data?.error || 'Unable to verify Google Calendar access');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { connected, isLoading, error, refresh };
}
