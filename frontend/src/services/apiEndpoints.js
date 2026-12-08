import apiClient from './apiClient';

export const tripEndpoints = {
  list: (filters) => apiClient('/trips', { params: filters }),

  get: (tripId) => apiClient(`/trips/${tripId}`),

  create: (payload) =>
    apiClient('/trips', { method: 'POST', body: payload }),

  update: (tripId, payload) =>
    apiClient(`/trips/${tripId}`, { method: 'PUT', body: payload }),

  archive: (tripId) =>
    apiClient(`/trips/${tripId}/archive`, { method: 'PATCH' }),

  restore: (tripId) =>
    apiClient(`/trips/${tripId}/restore`, { method: 'PATCH' }),

  remove: (tripId) =>
    apiClient(`/trips/${tripId}`, { method: 'DELETE' }),
};

export const destinationEndpoints = {
  list: (tripId) => apiClient(`/trips/${tripId}/destinations`),

  add: (tripId, payload) =>
    apiClient(`/trips/${tripId}/destinations`, {
      method: 'POST',
      body: payload,
    }),

  update: (tripId, destinationId, payload) =>
    apiClient(`/trips/${tripId}/destinations/${destinationId}`, {
      method: 'PUT',
      body: payload,
    }),

  remove: (tripId, destinationId) =>
    apiClient(`/trips/${tripId}/destinations/${destinationId}`, {
      method: 'DELETE',
    }),

  reorder: (tripId, destinationIds) =>
    apiClient(`/trips/${tripId}/destinations/reorder`, {
      method: 'PATCH',
      body: { destination_ids: destinationIds },
    }),
};

export const itineraryEndpoints = {
  get: (tripId) => apiClient(`/trips/${tripId}/itinerary`),

  places: (tripId, destinationId) =>
    apiClient(`/trips/${tripId}/destinations/${destinationId}/places`),

  addPlace: (tripId, destinationId, payload) =>
    apiClient(`/trips/${tripId}/destinations/${destinationId}/places`, {
      method: 'POST',
      body: payload,
    }),

  updatePlace: (tripId, destinationId, placeId, payload) =>
    apiClient(
      `/trips/${tripId}/destinations/${destinationId}/places/${placeId}`,
      { method: 'PUT', body: payload },
    ),

  removePlace: (tripId, destinationId, placeId) =>
    apiClient(
      `/trips/${tripId}/destinations/${destinationId}/places/${placeId}`,
      { method: 'DELETE' },
    ),

  reorderPlaces: (tripId, destinationId, placeIds) =>
    apiClient(
      `/trips/${tripId}/destinations/${destinationId}/places/reorder`,
      { method: 'PATCH', body: { place_ids: placeIds } },
    ),
};
