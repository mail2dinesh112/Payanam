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

export default function OverviewKpis({ kpis, loading }) {
  const tiles = [
    { icon: 'ti-luggage', label: 'Total trips', value: kpis?.total_trips ?? 0 },
    {
      icon: 'ti-users',
      label: 'Total travelers',
      value: kpis?.total_travelers ?? 0,
    },
    {
      icon: 'ti-home',
      label: 'Total families',
      value: kpis?.total_families ?? 0,
    },
    {
      icon: 'ti-wallet',
      label: 'Total expenses',
      value: formatCurrency(kpis?.total_expenses ?? 0),
    },
    {
      icon: 'ti-ruler',
      label: 'Total distance',
      value:
        kpis?.total_distance_km === null ||
        kpis?.total_distance_km === undefined
          ? 'Unavailable'
          : formatDistance(kpis.total_distance_km),
    },
    {
      icon: 'ti-calendar-event',
      label: 'Upcoming trips',
      value: kpis?.upcoming_trips ?? 0,
    },
  ];

  return (
    <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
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
