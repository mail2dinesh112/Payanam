import { Navigate, useLocation, useParams } from 'react-router-dom';

import { useActiveTrip } from './activeTripContext';

export default function TripGuard({ children }) {
  const { tripId: activeTripId, trip, validating } = useActiveTrip();
  const { tripId } = useParams();
  const location = useLocation();

  if (validating) {
    return (
      <div className="p-8 text-sm text-ink-3">
        Checking selected trip…
      </div>
    );
  }

  if (!activeTripId || !trip) {
    return (
      <Navigate
        to="/dashboard"
        replace
        state={{
          needTrip: true,
          from: location.pathname,
        }}
      />
    );
  }

  if (tripId && tripId !== activeTripId) {
    return (
      <Navigate
        to={location.pathname.replace(tripId, activeTripId)}
        replace
      />
    );
  }

  return children;
}
