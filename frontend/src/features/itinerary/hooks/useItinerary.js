import { useCallback, useEffect, useState } from 'react';

import {
  destinationEndpoints,
  itineraryEndpoints,
} from '../../../services/apiEndpoints';

export function useItinerary(tripId) {
  const [itinerary, setItinerary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    if (!tripId) return;

    setLoading(true);
    setError(null);

    try {
      const data = await itineraryEndpoints.get(tripId);

      setItinerary(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addDestination = async (payload) => {
    await destinationEndpoints.add(tripId, payload);
    await refresh();
  };

  const updateDestination = async (destinationId, payload) => {
    await destinationEndpoints.update(tripId, destinationId, payload);
    await refresh();
  };

  const removeDestination = async (destinationId) => {
    await destinationEndpoints.remove(tripId, destinationId);
    await refresh();
  };

  const reorderDestinations = async (destinationIds) => {
    await destinationEndpoints.reorder(tripId, destinationIds);
    await refresh();
  };

  const addPlace = async (destinationId, payload) => {
    await itineraryEndpoints.addPlace(tripId, destinationId, payload);
    await refresh();
  };

  const updatePlace = async (destinationId, placeId, payload) => {
    await itineraryEndpoints.updatePlace(
      tripId,
      destinationId,
      placeId,
      payload,
    );
    await refresh();
  };

  const removePlace = async (destinationId, placeId) => {
    await itineraryEndpoints.removePlace(tripId, destinationId, placeId);
    await refresh();
  };

  const reorderPlaces = async (destinationId, placeIds) => {
    await itineraryEndpoints.reorderPlaces(
      tripId,
      destinationId,
      placeIds,
    );
    await refresh();
  };

  return {
    itinerary,
    loading,
    error,
    refresh,
    addDestination,
    updateDestination,
    removeDestination,
    reorderDestinations,
    addPlace,
    updatePlace,
    removePlace,
    reorderPlaces,
  };
}

export default useItinerary;
