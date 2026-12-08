import { formatCurrency } from '../../../utils/formatCurrency';
import { formatDistance } from '../../maps/utils/routeDisplay';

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

export default function DashboardStats({ dashboard, loading }) {
  const tiles = [
    {
      icon: 'ti-users',
      label: 'Participants',
      value: dashboard?.counts?.participants ?? 0,
    },
    {
      icon: 'ti-map-pin',
      label: 'Destinations',
      value: dashboard?.counts?.destinations ?? 0,
    },
    {
      icon: 'ti-wallet',
      label: 'Total expenses',
      value: formatCurrency(dashboard?.expenses?.total ?? 0),
    },
    {
      icon: 'ti-ruler',
      label: 'Trip distance',
      value:
        dashboard?.route?.availability === 'available'
          ? formatDistance(dashboard.route.total_distance_km)
          : 'Unavailable',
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
