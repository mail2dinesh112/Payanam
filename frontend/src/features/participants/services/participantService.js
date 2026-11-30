import apiClient from '../../../services/apiClient';

export const participantEndpoints = {
  summary: (tripId) => apiClient(`/trips/${tripId}/participants/summary`),

  families: (tripId) => apiClient(`/trips/${tripId}/families`),

  addFamily: (tripId, payload) =>
    apiClient(`/trips/${tripId}/families`, {
      method: 'POST',
      body: payload,
    }),

  removeFamily: (tripId, familyId) =>
    apiClient(`/trips/${tripId}/families/${familyId}`, {
      method: 'DELETE',
    }),

  updateFamily: (familyId, payload) =>
    apiClient(`/families/${familyId}`, { method: 'PUT', body: payload }),

  addMember: (tripId, familyId, payload) =>
    apiClient(`/trips/${tripId}/families/${familyId}/members`, {
      method: 'POST',
      body: payload,
    }),

  updateMember: (tripId, familyId, memberId, payload) =>
    apiClient(
      `/trips/${tripId}/families/${familyId}/members/${memberId}`,
      { method: 'PUT', body: payload },
    ),

  removeMember: (tripId, familyId, memberId) =>
    apiClient(
      `/trips/${tripId}/families/${familyId}/members/${memberId}`,
      { method: 'DELETE' },
    ),

  friends: (tripId) => apiClient(`/trips/${tripId}/friends`),

  addFriend: (tripId, payload) =>
    apiClient(`/trips/${tripId}/friends`, {
      method: 'POST',
      body: payload,
    }),

  updateFriend: (tripId, friendId, payload) =>
    apiClient(`/trips/${tripId}/friends/${friendId}`, {
      method: 'PUT',
      body: payload,
    }),

  removeFriend: (tripId, friendId) =>
    apiClient(`/trips/${tripId}/friends/${friendId}`, {
      method: 'DELETE',
    }),

  masterFamilies: (search) =>
    apiClient('/families', { params: { search } }),

  masterFriends: (search) => apiClient('/friends', { params: { search } }),
};
