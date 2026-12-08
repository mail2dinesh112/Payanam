import apiClient from '../../../services/apiClient';

export const dashboardEndpoints = {
  overview: (params) =>
    apiClient('/dashboard/overview', { params }),

  get: (tripId) => apiClient(`/trips/${tripId}/dashboard`),

  history: () => apiClient('/dashboard/history'),
};

export default dashboardEndpoints;
