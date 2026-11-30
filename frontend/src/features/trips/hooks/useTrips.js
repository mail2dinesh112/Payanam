import { useCallback, useEffect, useState } from 'react';

import useDebounce from '../../../hooks/useDebounce';
import { tripEndpoints } from '../../../services/apiEndpoints';
import { STATUS_PRIORITY } from '../utils/tripStatus';

const DEFAULT_FILTERS = {
  trip_type: '',
  status: '',
  search: '',
  include_archived: false,
};

export function useTrips(initialFilters = {}) {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    ...DEFAULT_FILTERS,
    ...initialFilters,
  });

  const debouncedSearch = useDebounce(filters.search, 350);

  const fetchTrips = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await tripEndpoints.list({
        trip_type: filters.trip_type,
        status: filters.status,
        search: debouncedSearch,
        include_archived: filters.include_archived ? 'true' : undefined,
      });

      const ordered = Array.isArray(data)
        ? [...data].sort(
            (a, b) =>
              (STATUS_PRIORITY[a.status] ?? 4) -
                (STATUS_PRIORITY[b.status] ?? 4) ||
              String(a.start_date).localeCompare(String(b.start_date)),
          )
        : [];

      setTrips(ordered);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [
    filters.trip_type,
    filters.status,
    debouncedSearch,
    filters.include_archived,
  ]);

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  const setFilter = useCallback((key, value) => {
    setFilters((previous) => {
      if (previous[key] === value) return previous;

      return { ...previous, [key]: value };
    });
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const createTrip = async (payload) => {
    const created = await tripEndpoints.create(payload);
    await fetchTrips();

    return created;
  };

  const updateTrip = async (tripId, payload) => {
    const updated = await tripEndpoints.update(tripId, payload);
    await fetchTrips();

    return updated;
  };

  const archiveTrip = async (tripId) => {
    await tripEndpoints.archive(tripId);
    await fetchTrips();
  };

  const restoreTrip = async (tripId) => {
    await tripEndpoints.restore(tripId);
    await fetchTrips();
  };

  const deleteTrip = async (tripId) => {
    await tripEndpoints.remove(tripId);
    await fetchTrips();
  };

  return {
    trips,
    loading,
    error,
    filters,
    setFilter,
    clearFilters,
    fetchTrips,
    createTrip,
    updateTrip,
    archiveTrip,
    restoreTrip,
    deleteTrip,
  };
}

export default useTrips;
