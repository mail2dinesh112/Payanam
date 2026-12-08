import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { tripEndpoints } from '../services/apiEndpoints';

const STORAGE_KEY = 'payanam-active-trip';

const ActiveTripContext = createContext(null);

function readStoredTripId() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function ActiveTripProvider({ children }) {
  const [tripId, setTripId] = useState(readStoredTripId);
  const [trip, setTrip] = useState(null);
  const [validating, setValidating] = useState(
    Boolean(readStoredTripId()),
  );

  useEffect(() => {
    if (!tripId) {
      setTrip(null);
      setValidating(false);
      return undefined;
    }

    let active = true;

    setValidating(true);

    tripEndpoints
      .get(tripId)
      .then((data) => {
        if (active) {
          setTrip(data);
          setValidating(false);
        }
      })
      .catch(() => {
        // Trip was deleted or is no longer accessible.
        if (active) {
          try {
            localStorage.removeItem(STORAGE_KEY);
          } catch {
            // Storage is optional.
          }

          setTrip(null);
          setTripId(null);
          setValidating(false);
        }
      });

    return () => {
      active = false;
    };
  }, [tripId]);

  const selectTrip = useCallback((id) => {
    if (!id) return;

    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // Storage is optional.
    }

    setTripId(id);
  }, []);

  const clearTrip = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage is optional.
    }

    setTrip(null);
    setTripId(null);
    setValidating(false);
  }, []);

  const value = useMemo(
    () => ({
      tripId,
      trip,
      validating,
      selectTrip,
      clearTrip,
    }),
    [tripId, trip, validating, selectTrip, clearTrip],
  );

  return (
    <ActiveTripContext.Provider value={value}>
      {children}
    </ActiveTripContext.Provider>
  );
}

export function useActiveTrip() {
  const context = useContext(ActiveTripContext);

  if (!context) {
    throw new Error(
      'useActiveTrip must be used inside ActiveTripProvider',
    );
  }

  return context;
}
