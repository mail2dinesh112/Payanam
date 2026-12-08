import { Link } from 'react-router-dom';

import EmptyState from '../../../components/common/EmptyState';
import Loader from '../../../components/common/Loader';
import { formatCurrency } from '../../../utils/formatCurrency';
import { formatDate } from '../../../utils/formatDate';
import { ROUTES } from '../../../utils/constants';
import { formatDistance } from '../../maps/utils/routeDisplay';
import TripStatusBadge from '../../trips/components/TripStatusBadge';

export default function HistoryList({ trips, loading, error }) {
  if (loading) return <Loader label="Loading trip history…" />;

  if (error || trips.length === 0) {
    return (
      <EmptyState
        title={error ? "Couldn't load history" : 'No historical trips yet'}
        description={
          error ||
          'Completed and archived trips will appear here with their reports.'
        }
      />
    );
  }

  return (
    <div className="space-y-3">
      {trips.map((trip) => (
        <Link
          key={trip.id}
          to={ROUTES.dashboard(trip.id)}
          className="card flex flex-wrap items-center justify-between gap-4 p-4 transition-colors hover:border-primary/30"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-extrabold text-ink">{trip.name}</h3>
              <TripStatusBadge
                trip={{
                  start_date: trip.start_date,
                  end_date: trip.end_date,
                }}
                status={trip.status}
              />
              {trip.is_archived && (
                <span className="rounded-full bg-surface-2 px-2.5 py-1 text-[11px] font-bold text-ink-3">
                  Archived
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-ink-3">
              {formatDate(trip.start_date)} → {formatDate(trip.end_date)}
            </p>
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-ink-2">
            <span>{trip.participants} participants</span>
            <span>{trip.destinations} destinations</span>
            <span>{formatCurrency(trip.total_expenses)}</span>
            <span>
              {trip.total_distance_km === null
                ? 'Distance unavailable'
                : formatDistance(trip.total_distance_km)}
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
