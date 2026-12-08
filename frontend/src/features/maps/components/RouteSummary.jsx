import { formatDistance, formatDuration } from '../utils/routeDisplay';

function Tile({ icon, label, value }) {
  return (
    <div className="card flex items-center gap-3 p-4">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-tint text-xl text-primary">
        <i className={`ti ${icon}`} />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-ink-3">{label}</p>
        <p className="truncate text-lg font-bold leading-tight text-ink">
          {value}
        </p>
      </div>
    </div>
  );
}

export default function RouteSummary({ route, loading }) {
  const tiles = [
    {
      icon: 'ti-ruler',
      label: 'Total distance',
      value: formatDistance(route?.total_distance_km),
    },
    {
      icon: 'ti-clock',
      label: 'Est. travel time',
      value: formatDuration(route?.total_duration_minutes),
    },
    {
      icon: 'ti-route',
      label: 'Route legs',
      value: route?.legs?.length ?? 0,
    },
    {
      icon: 'ti-alert-triangle',
      label: 'Unavailable legs',
      value: route?.unavailable_leg_count ?? 0,
    },
  ];

  return (
    <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map((tile) => (
        <Tile
          key={tile.label}
          icon={tile.icon}
          label={tile.label}
          value={loading ? '—' : tile.value}
        />
      ))}
    </div>
  );
}
