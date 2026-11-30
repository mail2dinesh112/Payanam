import { formatCompactCurrency } from '../../../utils/formatCurrency';
import { formatDate, toDate } from '../../../utils/formatDate';
import { calculateTripStatus } from '../utils/tripStatus';

function codeOf(value) {
  const firstWord = (value || '')
    .replace(/[^A-Za-z0-9 ]/g, '')
    .trim()
    .split(/\s+/)[0];

  return (firstWord || '—').slice(0, 3).toUpperCase();
}

function initialsOf(value) {
  return (value || '')
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

function daysUntil(value) {
  const start = toDate(value);

  if (!start) return null;

  const today = new Date();
  const current = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  const target = new Date(
    start.getFullYear(),
    start.getMonth(),
    start.getDate(),
  );

  return Math.round((target - current) / (24 * 60 * 60 * 1000));
}

export default function BoardingPass({ trip, onNewTrip }) {
  const empty = !trip;
  const destinations = trip?.destinations ?? [];

  const origin = codeOf(trip?.starting_location);
  const destination = codeOf(destinations[0]?.name);
  const originCity = trip?.starting_location ?? 'From here';
  const destinationCity = destinations[0]?.name ?? 'Somewhere new';

  const status =
    trip?.status ??
    calculateTripStatus(trip?.start_date, trip?.end_date);
  const days = daysUntil(trip?.start_date);

  let badge = 'plan a trip';
  let badgeIcon = 'ti-plus';

  if (!empty) {
    badgeIcon = 'ti-clock';
    badge =
      status === 'Ongoing'
        ? 'happening now'
        : status === 'Completed'
          ? 'completed'
          : days === 0
            ? 'starts today'
            : `in ${Math.max(0, days ?? 0)} days`;
  }

  const dateLabel = empty
    ? '—'
    : `${formatDate(trip.start_date, { day: '2-digit', month: 'short' })} – ${formatDate(trip.end_date, { day: '2-digit', month: 'short' })}`;
  const budgetLabel = empty
    ? '—'
    : formatCompactCurrency(trip.estimated_budget);

  const openCreate = () => onNewTrip?.();

  return (
    <div
      className={`pass ${empty ? 'cursor-pointer transition-transform hover:-translate-y-0.5' : ''}`}
      onClick={empty ? openCreate : undefined}
      onKeyDown={
        empty
          ? (event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                openCreate();
              }
            }
          : undefined
      }
      role={empty ? 'button' : undefined}
      tabIndex={empty ? 0 : undefined}
      aria-label={empty ? 'Plan your first trip' : undefined}
    >
      <div className="relative px-[18px] pb-3.5 pt-4">
        <div className="pass-dots" />

        <div className="relative z-10 flex items-center justify-between gap-3 text-[12px] text-pass-2">
          <span className="truncate">
            Next trip ·{' '}
            {empty
              ? 'Your adventure'
              : trip.trip_type === 'FRIENDS'
                ? 'Friends'
                : 'Family'}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-pass-line bg-badge-bg px-2.5 py-1 text-[11.5px] font-semibold text-white">
            <i className={`ti ${badgeIcon}`} /> {badge}
          </span>
        </div>

        <div className="relative z-10 mt-3.5 flex items-center gap-2.5">
          <div className="min-w-0">
            <b className="block text-[26px] font-bold leading-none tracking-tight">
              {origin}
            </b>
            <small className="block max-w-[110px] truncate text-[12px] text-pass-2">
              {originCity}
            </small>
          </div>

          <div className="relative h-0.5 flex-1 bg-[repeating-linear-gradient(90deg,var(--pass-line)_0_6px,transparent_6px_11px)]">
            <i className="ti ti-plane absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rotate-90 text-[18px] text-white" />
            <span className="absolute -left-0.5 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-white" />
            <span className="absolute -right-0.5 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-pass-dot" />
          </div>

          <div className="min-w-0 text-right">
            <b className="block text-[26px] font-bold leading-none tracking-tight">
              {destination}
            </b>
            <small className="block max-w-[110px] truncate text-[12px] text-pass-2">
              {destinationCity}
            </small>
          </div>
        </div>
      </div>

      <div className="relative mx-3.5 border-t-2 border-dashed border-pass-line">
        <span className="absolute -left-6 -top-2.5 h-5 w-5 rounded-full bg-surface" />
        <span className="absolute -right-6 -top-2.5 h-5 w-5 rounded-full bg-surface" />
      </div>

      <div className="grid grid-cols-3 gap-2 px-[18px] pb-4 pt-3.5">
        <div className="min-w-0">
          <small className="block text-[11px] text-pass-2">Dates</small>
          <b className="block truncate text-[15px] font-semibold">{dateLabel}</b>
        </div>
        <div className="min-w-0">
          <small className="block text-[11px] text-pass-2">Budget</small>
          <b className="block truncate text-[15px] font-semibold">
            {budgetLabel}
          </b>
        </div>
        <div className="min-w-0">
          <small className="block text-[11px] text-pass-2">Group</small>
          <div className="mt-0.5 flex">
            {empty ? (
              <span className="grid h-[22px] w-[22px] place-items-center rounded-full border-2 border-primary bg-tint text-[10px] font-bold text-primary">
                <i className="ti ti-plus" />
              </span>
            ) : (
              destinations.slice(0, 3).map((item) => (
                <span
                  key={item.id}
                  className="-ml-1.5 grid h-[22px] w-[22px] place-items-center rounded-full border-2 border-primary bg-tint text-[9px] font-bold text-primary first:ml-0"
                >
                  {initialsOf(item.name)}
                </span>
              ))
            )}
            {!empty && destinations.length > 3 && (
              <span className="-ml-1.5 grid h-[22px] w-[22px] place-items-center rounded-full border-2 border-primary bg-tint text-[9px] font-bold text-primary">
                +{destinations.length - 3}
              </span>
            )}
            {!empty && destinations.length === 0 && (
              <b className="text-[15px] font-semibold">—</b>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
