import { Link, useLocation } from 'react-router-dom';

import payanamIcon from '../../assets/icons/payanam-icon-primary.svg';

const WORKSPACE = [
  { to: '/trips', label: 'My Trips', icon: 'ti-luggage', history: false },
  {
    to: '/trips?history=true',
    label: 'Trip History',
    icon: 'ti-history',
    history: true,
  },
  { label: 'Participants', icon: 'ti-users', participants: true },
  { label: 'Expenses', icon: 'ti-wallet', expenses: true },
  { label: 'Explore', icon: 'ti-compass', soon: true },
];

const COMING_SOON = [
  { label: 'Itinerary', icon: 'ti-route' },
  { label: 'Vehicles', icon: 'ti-car' },
  { label: 'Stays', icon: 'ti-building' },
  { label: 'Checklist', icon: 'ti-checklist' },
];

export default function Sidebar({ mini, open, onToggle, onClose }) {
  const location = useLocation();
  const isHistory =
    new URLSearchParams(location.search).get('history') === 'true';
  const isParticipants = location.pathname.includes('/participants');
  const isExpenses = location.pathname.includes('/expenses');

  let lastTripId = null;

  try {
    lastTripId = localStorage.getItem('payanam-last-trip');
  } catch {
    // Storage is optional.
  }

  const participantsPath = lastTripId
    ? `/trips/${lastTripId}/participants`
    : '/trips';

  const expensesPath = lastTripId
    ? `/trips/${lastTripId}/expenses`
    : '/trips';

  const hiddenWhenMini = mini ? 'lg:hidden' : '';
  const compact = mini ? 'lg:justify-center lg:px-0' : '';

  return (
    <aside
      aria-label="Main navigation"
      className={`fixed inset-y-0 left-0 z-40 flex w-[272px] flex-col gap-5 overflow-y-auto border-r border-line bg-surface px-3.5 py-5 transition-transform duration-200 lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:w-auto lg:translate-x-0 lg:overflow-hidden ${
        open ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex items-center justify-between gap-2 px-1">
        <Link
          to="/trips"
          onClick={onClose}
          className="flex min-w-0 items-center gap-[11px]"
        >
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

      <div>
        <p
          className={`px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-3 ${hiddenWhenMini}`}
        >
          Workspace
        </p>

        <nav className="flex flex-col gap-0.5">
          {WORKSPACE.map((item) => {
            const active = item.participants
              ? isParticipants
              : item.expenses
                ? isExpenses
                : !item.soon && isHistory === item.history;
            const classes = `relative flex h-[42px] items-center gap-3 rounded-[10px] px-3 text-sm transition-colors ${
              active
                ? 'bg-tint font-semibold text-primary'
                : item.soon
                  ? 'cursor-default text-ink-3'
                  : 'font-medium text-ink-2 hover:bg-surface-2 hover:text-ink'
            } ${compact}`;

            const content = (
              <>
                {active && !mini && (
                  <span className="absolute -left-3.5 top-2.5 bottom-2.5 w-[3px] rounded-r bg-primary" />
                )}
                <i className={`ti ${item.icon} text-[20px] shrink-0`} />
                <span className={hiddenWhenMini}>{item.label}</span>
                {item.soon && (
                  <em
                    className={`ml-auto rounded-md border border-line bg-surface-2 px-2 py-0.5 text-[10.5px] font-semibold not-italic text-ink-3 ${hiddenWhenMini}`}
                  >
                    Soon
                  </em>
                )}
              </>
            );

            return item.soon ? (
              <span key={item.label} className={classes} title={item.label}>
                {content}
              </span>
            ) : (
              <Link
                key={item.label}
                to={
                  item.participants
                    ? participantsPath
                    : item.expenses
                      ? expensesPath
                      : item.to
                }
                onClick={onClose}
                className={classes}
                title={item.label}
              >
                {content}
              </Link>
            );
          })}
        </nav>
      </div>

      <div>
        <p
          className={`px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-3 ${hiddenWhenMini}`}
        >
          Coming soon
        </p>

        <nav className="flex flex-col gap-0.5">
          {COMING_SOON.map((item) => (
            <span
              key={item.label}
              className={`flex h-[42px] items-center gap-3 rounded-[10px] px-3 text-sm text-ink-3 ${compact}`}
              title={item.label}
            >
              <i className={`ti ${item.icon} text-[20px] shrink-0`} />
              <span className={hiddenWhenMini}>{item.label}</span>
              <em
                className={`ml-auto rounded-md border border-line bg-surface-2 px-2 py-0.5 text-[10.5px] font-semibold not-italic text-ink-3 ${hiddenWhenMini}`}
              >
                Soon
              </em>
            </span>
          ))}
        </nav>
      </div>

      <div className="mt-auto flex flex-col gap-2.5">
        <div
          className={`flex items-center gap-2.5 rounded-xl bg-tint p-3 text-[13px] font-semibold text-primary ${compact}`}
          title="Need help?"
        >
          <i className="ti ti-help-circle text-[19px] shrink-0" />
          <span className={`min-w-0 ${hiddenWhenMini}`}>
            Need help?
            <small className="block text-[12px] font-normal text-ink-2">
              Guides and support
            </small>
          </span>
        </div>

        <div
          className={`flex items-center gap-2.5 rounded-xl border border-line p-2 ${compact}`}
          title="Dinesh"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-tint text-sm font-bold text-primary">
            D
          </span>
          <span className={`min-w-0 ${hiddenWhenMini}`}>
            <b className="block text-[13.5px] font-semibold">Dinesh</b>
            <small className="block text-[12px] text-ink-3">
              dinesh@mail.com
            </small>
          </span>
          <i className={`ti ti-selector ml-auto text-ink-3 ${hiddenWhenMini}`} />
        </div>
      </div>
    </aside>
  );
}
