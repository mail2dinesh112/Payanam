import { useCallback, useEffect, useState } from 'react';

import { participantEndpoints } from '../services/participantService';

export function useParticipants(tripId, tripType) {
  const [summary, setSummary] = useState(null);
  const [families, setFamilies] = useState([]);
  const [friends, setFriends] = useState([]);
  const [masterFamilies, setMasterFamilies] = useState([]);
  const [masterFriends, setMasterFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    if (!tripId || !tripType) return;

    setLoading(true);
    setError(null);

    try {
      const [summaryData, tripFamilies, tripFriends, savedFamilies, savedFriends] =
        await Promise.all([
          participantEndpoints.summary(tripId),
          tripType === 'FAMILY'
            ? participantEndpoints.families(tripId)
            : Promise.resolve([]),
          tripType === 'FRIENDS'
            ? participantEndpoints.friends(tripId)
            : Promise.resolve([]),
          participantEndpoints.masterFamilies(),
          participantEndpoints.masterFriends(),
        ]);

      setSummary(summaryData);
      setFamilies(Array.isArray(tripFamilies) ? tripFamilies : []);
      setFriends(Array.isArray(tripFriends) ? tripFriends : []);
      setMasterFamilies(Array.isArray(savedFamilies) ? savedFamilies : []);
      setMasterFriends(Array.isArray(savedFriends) ? savedFriends : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [tripId, tripType]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addFamily = async (payload) => {
    await participantEndpoints.addFamily(tripId, payload);
    await refresh();
  };

  const removeFamily = async (familyId) => {
    await participantEndpoints.removeFamily(tripId, familyId);
    await refresh();
  };

  const updateFamily = async (familyId, payload) => {
    await participantEndpoints.updateFamily(familyId, payload);
    await refresh();
  };

  const addMember = async (familyId, payload) => {
    await participantEndpoints.addMember(tripId, familyId, payload);
    await refresh();
  };

  const updateMember = async (familyId, memberId, payload) => {
    await participantEndpoints.updateMember(
      tripId,
      familyId,
      memberId,
      payload,
    );
    await refresh();
  };

  const removeMember = async (familyId, memberId) => {
    await participantEndpoints.removeMember(tripId, familyId, memberId);
    await refresh();
  };

  const addFriend = async (payload) => {
    await participantEndpoints.addFriend(tripId, payload);
    await refresh();
  };

  const updateFriend = async (friendId, payload) => {
    await participantEndpoints.updateFriend(tripId, friendId, payload);
    await refresh();
  };

  const removeFriend = async (friendId) => {
    await participantEndpoints.removeFriend(tripId, friendId);
    await refresh();
  };

  return {
    summary,
    families,
    friends,
    masterFamilies,
    masterFriends,
    loading,
    error,
    refresh,
    addFamily,
    removeFamily,
    updateFamily,
    addMember,
    updateMember,
    removeMember,
    addFriend,
    updateFriend,
    removeFriend,
  };
}

export default useParticipants;
