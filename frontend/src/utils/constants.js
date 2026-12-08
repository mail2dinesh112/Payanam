export const TRIP_TYPES = [
  { value: 'FAMILY', label: 'Family' },
  { value: 'FRIENDS', label: 'Friends' },
];

export const TRIP_STATUSES = ['Planning', 'Upcoming', 'Ongoing', 'Completed'];

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export const ROUTES = {
  trips: '/trips',
  createTrip: '/trips/new',
  tripDetails: (tripId) => `/trips/${tripId}`,
  editTrip: (tripId) => `/trips/${tripId}/edit`,
  participants: (tripId) => `/trips/${tripId}/participants`,
  expenses: (tripId) => `/trips/${tripId}/expenses`,
  itinerary: (tripId) => `/trips/${tripId}/itinerary`,
  map: (tripId) => `/trips/${tripId}/map`,
  dashboard: (tripId) => `/trips/${tripId}/dashboard`,
  history: '/history',
};
