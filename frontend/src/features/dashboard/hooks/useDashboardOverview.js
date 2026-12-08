import { useEffect, useState } from 'react';

import { tripEndpoints } from '../../../services/apiEndpoints';
import { dashboardEndpoints } from '../services/dashboardService';

export function useDashboardOverview(tripId, familyId) {
  const [overview, setOverview] = useState(null);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError(null);

    Promise.all([
      dashboardEndpoints.overview({
        trip_id: tripId || undefined,
        family_id: familyId || undefined,
      }),
      tripEndpoints.list(),
    ])
      .then(([data, tripList]) => {
        if (active) {
          setOverview(data);
          setTrips(Array.isArray(tripList) ? tripList : []);
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [tripId, familyId]);

  return { overview, trips, loading, error };
}

export default useDashboardOverview;
