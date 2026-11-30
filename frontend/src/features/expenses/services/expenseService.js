import apiClient from '../../../services/apiClient';

export const expenseEndpoints = {
  list: (tripId, params) =>
    apiClient(`/trips/${tripId}/expenses`, { params }),

  get: (tripId, expenseId) =>
    apiClient(`/trips/${tripId}/expenses/${expenseId}`),

  create: (tripId, payload) =>
    apiClient(`/trips/${tripId}/expenses`, {
      method: 'POST',
      body: payload,
    }),

  update: (tripId, expenseId, payload) =>
    apiClient(`/trips/${tripId}/expenses/${expenseId}`, {
      method: 'PUT',
      body: payload,
    }),

  remove: (tripId, expenseId) =>
    apiClient(`/trips/${tripId}/expenses/${expenseId}`, {
      method: 'DELETE',
    }),

  balances: (tripId) => apiClient(`/trips/${tripId}/balances`),

  settlements: (tripId) => apiClient(`/trips/${tripId}/settlements`),

  addSettlement: (tripId, payload) =>
    apiClient(`/trips/${tripId}/settlements`, {
      method: 'POST',
      body: payload,
    }),

  confirmSettlement: (tripId, settlementId) =>
    apiClient(`/trips/${tripId}/settlements/${settlementId}/confirm`, {
      method: 'PATCH',
    }),

  removeSettlement: (tripId, settlementId) =>
    apiClient(`/trips/${tripId}/settlements/${settlementId}`, {
      method: 'DELETE',
    }),
};
