import { useCallback, useEffect, useState } from 'react';

import { mapEndpoints } from '../services/mapService';

export function useRoute(tripId) {
  const [route, setRoute] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    if (!tripId) return;

    setLoading(true);
    setError(null);

    try {
      const data = await mapEndpoints.route(tripId);

      setRoute(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { route, loading, error, refresh };
}

export default useRoute;
