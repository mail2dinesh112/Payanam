import { Link } from 'react-router-dom';

import { formatDate } from '../../../utils/formatDate';
import { ROUTES } from '../../../utils/constants';
import TripStatusBadge from '../../trips/components/TripStatusBadge';

const LINKS = [
  { key: 'participants', label: 'Participants', icon: 'ti-users' },
  { key: 'itinerary', label: 'Itinerary', icon: 'ti-route' },
  { key: 'expenses', label: 'Expenses', icon: 'ti-wallet' },
  { key: 'map', label: 'Route Map', icon: 'ti-map' },
];

export default function DashboardInfo({ trip }) {
  return (
    <section className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-extrabold text-ink">{trip.name}</h2>
            <TripStatusBadge trip={trip} status={trip.status} />
          </div>
          <p className="mt-1 text-sm text-ink-2">
            {trip.trip_type === 'FAMILY' ? 'Family trip' : 'Friends trip'} · From{' '}
            {trip.starting_location}
          </p>
          <p className="text-sm text-ink-2">
            {formatDate(trip.start_date)} → {formatDate(trip.end_date)}
          </p>
        </div>

        <Link to={ROUTES.editTrip(trip.id)} className="btn btn-ghost">
          <i className="ti ti-pencil" /> Edit trip
        </Link>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {LINKS.map((link) => (
          <Link
            key={link.key}
            to={ROUTES[link.key](trip.id)}
            className="inline-flex items-center gap-1.5 rounded-full bg-tint px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-tint-hover"
          >
            <i className={`ti ${link.icon}`} /> {link.label}
          </Link>
        ))}
      </div>
    </section>
  );
}
