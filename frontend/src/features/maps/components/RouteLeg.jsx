import { formatDistance, formatDuration } from '../utils/routeDisplay';

export default function RouteLeg({ leg, index, isFirst, isLast }) {
  const unavailable = leg.status !== 'ok';

  return (
    <li className="surface rounded-xl p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-tint text-xs font-bold text-primary">
            {index + 1}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">
              {leg.from_name} → {leg.to_name}
            </p>
            <p className="text-xs text-ink-3">
              {isFirst ? 'Start of trip' : ''}
              {isFirst && isLast ? ' · ' : ''}
              {isLast ? 'Final destination' : ''}
              {!isFirst && !isLast ? `Leg ${index + 1}` : ''}
            </p>
          </div>
        </div>

        <a
          href={leg.navigation_url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          <i className="ti ti-external-link" /> Open route
        </a>
      </div>

      <div className="mt-3 flex flex-wrap gap-4 text-sm">
        <span className="inline-flex items-center gap-1.5 text-ink-2">
          <i className="ti ti-ruler text-primary-2" />
          {formatDistance(leg.distance_km)}
        </span>
        <span className="inline-flex items-center gap-1.5 text-ink-2">
          <i className="ti ti-clock text-primary-2" />
          {formatDuration(leg.duration_minutes)}
        </span>
      </div>

      {unavailable && (
        <p className="mt-2 rounded-lg bg-surface-2 px-3 py-2 text-xs text-ink-3">
          Route information unavailable — location missing for this leg.
        </p>
      )}
    </li>
  );
}
