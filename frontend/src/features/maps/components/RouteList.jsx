import EmptyState from '../../../components/common/EmptyState';
import Loader from '../../../components/common/Loader';
import RouteLeg from './RouteLeg';
import { formatDistance, formatDuration } from '../utils/routeDisplay';

export default function RouteList({ route, loading, error }) {
  if (loading) return <Loader label="Calculating route…" />;

  if (error) {
    return (
      <EmptyState title="Couldn't calculate route" description={error} />
    );
  }

  const legs = route?.legs ?? [];
  const points = route?.destinations ?? [];

  if (legs.length === 0) {
    return (
      <EmptyState
        title="No route yet"
        description="Add at least two destinations with locations to see route distances."
      />
    );
  }

  return (
    <section className="card p-5">
      <div className="mb-4">
        <h2 className="text-lg font-extrabold text-ink">Route order</h2>
        <p className="text-sm text-ink-2">
          {points.length} destinations in your planned sequence
        </p>
      </div>

      {points.length > 0 && (
        <div className="mb-4 grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl bg-tint px-3 py-2">
            <p className="text-[11px] font-bold uppercase tracking-wide text-primary">
              Start
            </p>
            <p className="truncate text-sm font-semibold text-ink">
              {points[0].name}
            </p>
          </div>
          <div className="rounded-xl bg-surface-2 px-3 py-2">
            <p className="text-[11px] font-bold uppercase tracking-wide text-ink-3">
              Final destination
            </p>
            <p className="truncate text-sm font-semibold text-ink">
              {points[points.length - 1].name}
            </p>
          </div>
        </div>
      )}

      <ol className="space-y-2">
        {legs.map((leg, index) => (
          <RouteLeg
            key={`${leg.from_id}-${leg.to_id}`}
            leg={leg}
            index={index}
            isFirst={index === 0}
            isLast={index === legs.length - 1}
          />
        ))}
      </ol>

      <div className="mt-4 grid gap-2 border-t border-line pt-4 sm:grid-cols-2">
        <div>
          <p className="text-xs text-ink-3">Total distance</p>
          <p className="text-lg font-bold text-ink">
            {formatDistance(route?.total_distance_km)}
          </p>
        </div>
        <div>
          <p className="text-xs text-ink-3">Estimated travel time</p>
          <p className="text-lg font-bold text-ink">
            {formatDuration(route?.total_duration_minutes)}
          </p>
        </div>
      </div>
    </section>
  );
}
