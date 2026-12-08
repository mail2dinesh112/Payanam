import { useCallback, useEffect, useState } from 'react';

import { dashboardEndpoints } from '../services/dashboardService';

export function useDashboard(tripId) {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    if (!tripId) return;

    setLoading(true);
    setError(null);

    try {
      const data = await dashboardEndpoints.get(tripId);

      setDashboard(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { dashboard, loading, error, refresh };
}

export default useDashboard;
