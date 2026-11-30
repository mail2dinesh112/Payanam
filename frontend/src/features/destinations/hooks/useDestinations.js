import { useCallback, useEffect, useState } from 'react';

import { destinationEndpoints } from '../../../services/apiEndpoints';

export function useDestinations(tripId) {
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchDestinations = useCallback(async () => {
    if (!tripId) return;

    setLoading(true);
    setError(null);

    try {
      const data = await destinationEndpoints.list(tripId);

      setDestinations(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    fetchDestinations();
  }, [fetchDestinations]);

  const addDestination = async (payload) => {
    const created = await destinationEndpoints.add(tripId, payload);
    await fetchDestinations();

    return created;
  };

  const updateDestination = async (destinationId, payload) => {
    const updated = await destinationEndpoints.update(
      tripId,
      destinationId,
      payload,
    );

    await fetchDestinations();

    return updated;
  };

  const removeDestination = async (destinationId) => {
    await destinationEndpoints.remove(tripId, destinationId);
    await fetchDestinations();
  };

  const reorderDestinations = async (destinationIds) => {
    const reordered = await destinationEndpoints.reorder(
      tripId,
      destinationIds,
    );

    setDestinations(Array.isArray(reordered) ? reordered : destinations);

    return reordered;
  };

  return {
    destinations,
    loading,
    error,
    fetchDestinations,
    addDestination,
    updateDestination,
    removeDestination,
    reorderDestinations,
  };
}

export default useDestinations;
