import apiClient from '../../../services/apiClient';

export const mapEndpoints = {
  route: (tripId) => apiClient(`/trips/${tripId}/route`),
};

export default mapEndpoints;
