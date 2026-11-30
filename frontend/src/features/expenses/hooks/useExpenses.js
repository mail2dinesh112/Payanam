import { useCallback, useEffect, useState } from 'react';

import { participantEndpoints } from '../../participants/services/participantService';
import { expenseEndpoints } from '../services/expenseService';

export function useExpenses(tripId, tripType) {
  const [expenses, setExpenses] = useState([]);
  const [balances, setBalances] = useState(null);
  const [settlements, setSettlements] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [families, setFamilies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    if (!tripId || !tripType) return;

    setLoading(true);
    setError(null);

    try {
      const [expenseList, balanceData, settlementList] = await Promise.all([
        expenseEndpoints.list(tripId),
        expenseEndpoints.balances(tripId),
        expenseEndpoints.settlements(tripId),
      ]);

      let participantOptions = [];
      let familyOptions = [];

      if (tripType === 'FAMILY') {
        const tripFamilies = await participantEndpoints.families(tripId);

        familyOptions = tripFamilies.map((link) => ({
          id: link.family.id,
          name: link.family.name,
        }));

        participantOptions = tripFamilies.flatMap((link) =>
          link.members.map((member) => ({
            id: member.id,
            name: member.name,
            familyId: link.family.id,
            familyName: link.family.name,
          })),
        );
      } else {
        const tripFriends = await participantEndpoints.friends(tripId);

        participantOptions = tripFriends.map((link) => ({
          id: link.friend.id,
          name: link.friend.name,
        }));
      }

      setExpenses(Array.isArray(expenseList) ? expenseList : []);
      setBalances(balanceData ?? null);
      setSettlements(Array.isArray(settlementList) ? settlementList : []);
      setParticipants(participantOptions);
      setFamilies(familyOptions);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [tripId, tripType]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const createExpense = async (payload) => {
    await expenseEndpoints.create(tripId, payload);
    await refresh();
  };

  const updateExpense = async (expenseId, payload) => {
    await expenseEndpoints.update(tripId, expenseId, payload);
    await refresh();
  };

  const deleteExpense = async (expenseId) => {
    await expenseEndpoints.remove(tripId, expenseId);
    await refresh();
  };

  const addSettlement = async (payload) => {
    await expenseEndpoints.addSettlement(tripId, payload);
    await refresh();
  };

  const confirmSettlement = async (settlementId) => {
    await expenseEndpoints.confirmSettlement(tripId, settlementId);
    await refresh();
  };

  const deleteSettlement = async (settlementId) => {
    await expenseEndpoints.removeSettlement(tripId, settlementId);
    await refresh();
  };

  return {
    expenses,
    balances,
    settlements,
    participants,
    families,
    loading,
    error,
    refresh,
    createExpense,
    updateExpense,
    deleteExpense,
    addSettlement,
    confirmSettlement,
    deleteSettlement,
  };
}

export default useExpenses;
