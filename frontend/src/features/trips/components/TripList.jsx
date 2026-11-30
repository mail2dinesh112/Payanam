import { Link } from 'react-router-dom';

import EmptyState from '../../../components/common/EmptyState';
import Loader from '../../../components/common/Loader';
import TripCard from './TripCard';

export default function TripList({ trips, loading, error, action, onCreate }) {
  if (loading) return <Loader label="Loading your trips…" />;

  if (error || !trips.length) {
    return (
      <EmptyState
        title={error ? "Couldn't load trips" : 'No trips yet'}
        description={
          error ||
          'Start by creating a Family or Friends trip. Your adventures will show up here.'
        }
        action={action}
      />
    );
  }

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
      {trips.map((trip) => (
        <TripCard key={trip.id} trip={trip} />
      ))}

      {onCreate && (
        <Link
          to={onCreate}
          className="flex min-h-[186px] flex-col items-center justify-center gap-2 rounded-2xl border-[1.5px] border-dashed border-primary/30 text-sm font-semibold text-primary transition-colors hover:bg-tint"
        >
          <span className="grid h-10 w-10 place-items-center rounded-[10px] bg-tint text-[20px]">
            <i className="ti ti-plus" />
          </span>
          Plan a new trip
        </Link>
      )}
    </div>
  );
}
