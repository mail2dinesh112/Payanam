import { Link, useLocation } from 'react-router-dom';

import { useActiveTrip } from '../../app/activeTripContext';
import payanamIcon from '../../assets/icons/payanam-icon-primary.svg';

const GLOBAL_LINKS = [
  { to: '/', label: 'Dashboard', icon: 'ti-layout-dashboard', key: 'dashboard' },
  { to: '/trips', label: 'Trips', icon: 'ti-luggage', key: 'trips' },
  { to: '/history', label: 'History', icon: 'ti-history', key: 'history' },
];

const TRIP_LINKS = [
  {
    label: 'Overview',
    icon: 'ti-home',
    segment: '/dashboard',
  },
  {
    label: 'Travelers',
    icon: 'ti-users',
    segment: '/participants',
  },
  {
    label: 'Families',
    icon: 'ti-home-user',
    segment: '/participants',
    hash: '#families',
  },
  {
    label: 'Expenses',
    icon: 'ti-wallet',
    segment: '/expenses',
  },
  {
    label: 'Itinerary',
    icon: 'ti-route',
    segment: '/itinerary',
  },
  {
    label: 'Route Map',
    icon: 'ti-map',
    segment: '/map',
  },
  {
    label: 'Reports',
    icon: 'ti-chart-bar',
    segment: '/dashboard',
    hash: '#reports',
  },
];

const SOON_LINKS = [
  { label: 'Accommodation', icon: 'ti-building' },
  { label: 'Transportation', icon: 'ti-car' },
  { label: 'Checklist', icon: 'ti-checklist' },
];

function isGlobalActive(pathname, key) {
  if (key === 'dashboard') return pathname === '/';

  if (key === 'trips') {
    return pathname === '/trips' || pathname.startsWith('/trips/');
  }

  return pathname === '/history';
}

export default function Sidebar({ mini, open, onToggle, onClose }) {
  const location = useLocation();
  const { tripId, trip } = useActiveTrip();

  const hiddenWhenMini = mini ? 'lg:hidden' : '';
  const compact = mini ? 'lg:justify-center lg:px-0' : '';

  const renderLink = ({
    to,
    label,
    icon,
    active,
    disabled = false,
    soon = false,
  }) => {
    const classes = `relative flex h-[42px] items-center gap-3 rounded-[10px] px-3 text-sm transition-colors ${compact} ${
      active
        ? 'bg-tint font-semibold text-primary'
        : disabled || soon
          ? 'cursor-not-allowed text-ink-3 opacity-50'
          : 'font-medium text-ink-2 hover:bg-surface-2 hover:text-ink'
    }`;

    const content = (
      <>
        {active && !mini && (
          <span className="absolute -left-3.5 top-2.5 bottom-2.5 w-[3px] rounded-r bg-primary" />
        )}
        <i className={`ti ${icon} text-[20px] shrink-0`} />
        <span className={hiddenWhenMini}>{label}</span>
        {(disabled || soon) && (
          <i
            className={`ti ${disabled ? 'ti-lock' : 'ti-clock'} ml-auto text-[15px] ${hiddenWhenMini}`}
          />
        )}
      </>
    );

    if (disabled || soon) {
      return (
        <span key={label} className={classes} aria-disabled="true" title="Select a trip first">
          {content}
        </span>
      );
    }

    return (
      <Link
        key={label}
        to={to}
        onClick={onClose}
        className={classes}
      >
        {content}
      </Link>
    );
  };

  return (
    <aside
      aria-label="Main navigation"
      className={`fixed inset-y-0 left-0 z-40 flex w-[272px] flex-col gap-5 overflow-y-auto border-r border-line bg-surface px-3.5 py-5 transition-transform duration-200 lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:w-auto lg:translate-x-0 lg:overflow-hidden ${
        open ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex items-center justify-between gap-2 px-1">
        <Link to="/" onClick={onClose} className="flex min-w-0 items-center gap-[11px]">
          <img
            src={payanamIcon}
            alt=""
            className="h-auto w-[46px] shrink-0"
          />
          <span className={`min-w-0 ${hiddenWhenMini}`}>
            <b className="block truncate text-[17px] font-bold tracking-tight">
              Payanam
            </b>
            <small className="block text-[11.5px] text-ink-3">
              Trips, together
            </small>
          </span>
        </Link>

        <button
          type="button"
          onClick={onToggle}
          aria-label={mini ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden h-[30px] w-[30px] place-items-center rounded-lg text-[18px] text-ink-3 transition-colors hover:bg-tint hover:text-primary lg:grid"
        >
          <i className={`ti ${mini ? 'ti-chevron-right' : 'ti-chevron-left'}`} />
        </button>
      </div>

      <div className={`surface rounded-xl p-3 ${compact}`}>
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-tint text-primary">
            <i className="ti ti-luggage" />
          </span>
          <div className={`min-w-0 ${hiddenWhenMini}`}>
            <p className="text-[10px] font-bold uppercase tracking-wide text-ink-3">
              Active trip
            </p>
            <p className="truncate text-sm font-semibold text-ink">
              {trip?.name ?? 'No trip selected'}
            </p>
          </div>
        </div>
        {!mini && (
          <Link
            to="/trips"
            onClick={onClose}
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            {trip ? 'Switch trip' : 'Choose a trip'} <i className="ti ti-arrow-right" />
          </Link>
        )}
      </div>

      <nav className="flex flex-col gap-0.5">
        <p className={`px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-3 ${hiddenWhenMini}`}>
          Workspace
        </p>

        {GLOBAL_LINKS.map((item) =>
          renderLink({
            ...item,
            active: isGlobalActive(location.pathname, item.key),
          }),
        )}

        <p className={`mt-4 px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-3 ${hiddenWhenMini}`}>
          Trip
        </p>

        {TRIP_LINKS.map((item) => {
          const base = tripId
            ? `/trips/${tripId}${item.segment}`
            : null;

          const active = Boolean(
            base &&
              location.pathname.startsWith(base) &&
              (item.hash
                ? location.hash === item.hash
                : location.hash !== '#families' &&
                  location.hash !== '#reports'),
          );

          return renderLink({
            ...item,
            to: tripId
              ? `${base}${item.hash ?? ''}`
              : '/dashboard',
            disabled: !tripId,
            active,
          });
        })}

        {SOON_LINKS.map((item) =>
          renderLink({ ...item, to: '#', soon: true }),
        )}
      </nav>

      <div className={`mt-auto ${compact}`}>
        <div className="flex items-center gap-2.5 rounded-xl border border-line p-2">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-tint text-xs font-bold text-primary">
            D
          </span>
          <div className={`min-w-0 ${hiddenWhenMini}`}>
            <b className="block text-[13.5px] font-semibold">Dinesh</b>
            <small className="block text-[12px] text-ink-3">
              dinesh@mail.com
            </small>
          </div>
        </div>
      </div>
    </aside>
  );
}
