import { Link } from 'react-router-dom';

import { useActiveTrip } from '../../../app/activeTripContext';
import { ROUTES } from '../../../utils/constants';
import { formatCurrency } from '../../../utils/formatCurrency';
import { formatDate } from '../../../utils/formatDate';
import { tripProgress } from '../utils/tripStatus';
import TripStatusBadge from './TripStatusBadge';

const shortDate = (value) =>
  formatDate(value, { day: '2-digit', month: 'short' });

export default function TripCard({ trip }) {
  const progress = tripProgress(trip);
  const { tripId, selectTrip } = useActiveTrip();
  const isActive = tripId === trip.id;

  return (
    <Link
      to={ROUTES.tripDetails(trip.id)}
      onClick={() => selectTrip(trip.id)}
      className={`card group block overflow-hidden p-3.5 transition-all hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-[0_10px_24px_rgba(20,30,40,0.06)] ${
        isActive ? 'border-primary/50 ring-2 ring-primary/15' : ''
      }`}
    >
      <div className="flex h-[72px] items-start justify-between rounded-[11px] bg-tint p-2.5">
        <TripStatusBadge trip={trip} status={trip.status} />
        <i
          className={`ti self-end text-[30px] text-primary-2 opacity-50 ${
            trip.trip_type === 'FRIENDS' ? 'ti-friends' : 'ti-users'
          }`}
        />
      </div>

      <h4 className="mt-3 truncate text-[15px] font-semibold group-hover:text-primary">
        {trip.name}
      </h4>
      <p className="mt-0.5 truncate text-[12.5px] text-ink-2">
        {shortDate(trip.start_date)} – {shortDate(trip.end_date)} ·{' '}
        {trip.trip_type === 'FAMILY' ? 'Family' : 'Friends'}
      </p>

      <div className="bar mt-3">
        <div style={{ width: `${progress}%` }} />
      </div>

      <div className="mt-2 flex items-center justify-between gap-2 text-[11.5px] text-ink-3">
        <span className="flex min-w-0 items-center gap-1 truncate">
          <i className="ti ti-map-pin shrink-0" />
          <span className="truncate">{trip.starting_location}</span>
        </span>
        <span className="shrink-0 font-semibold text-primary">
          {formatCurrency(trip.estimated_budget)}
        </span>
      </div>

      {trip.is_archived && (
        <span className="mt-2 inline-block rounded-md border border-line bg-surface-2 px-2 py-0.5 text-[10.5px] font-semibold text-ink-3">
          Archived
        </span>
      )}
    </Link>
  );
}
