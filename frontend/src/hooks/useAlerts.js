import { useEffect, useState, useCallback, useRef } from 'react';
import { getUnreadAlerts, markAlertRead } from '../services/alertService';

/**
 * Custom hook that polls for unread alerts at a configurable interval.
 * Only polls when the user is authenticated (checks localStorage for authToken).
 *
 * @param {number} [pollingIntervalMs=30000] - Polling interval in milliseconds.
 * @returns {{ alerts: Array, unreadCount: number, markRead: (id: string) => Promise<void>, loading: boolean, error: string|null }}
 */
export function useAlerts(pollingIntervalMs = 30000) {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const intervalRef = useRef(null);

  const isAuthenticated = useCallback(() => {
    return Boolean(localStorage.getItem('authToken'));
  }, []);

  const fetchAlerts = useCallback(async () => {
    if (!isAuthenticated()) {
      setAlerts([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await getUnreadAlerts();
      setAlerts(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch alerts');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchAlerts();

    intervalRef.current = setInterval(() => {
      if (isAuthenticated()) {
        fetchAlerts();
      }
    }, pollingIntervalMs);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [fetchAlerts, isAuthenticated, pollingIntervalMs]);

  const markRead = useCallback(async (id) => {
    try {
      await markAlertRead(id);
      setAlerts((prev) => prev.filter((alert) => alert.id !== id));
    } catch (err) {
      setError(err.message || 'Failed to mark alert as read');
    }
  }, []);

  const unreadCount = alerts.length;

  return { alerts, unreadCount, markRead, loading, error };
}