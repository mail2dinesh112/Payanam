import { useEffect, useState } from 'react';
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';

import { useActiveTrip } from '../../app/activeTripContext';

function breadcrumbs(pathname) {
  const isHistory = pathname === '/history';

  const crumbs = ['Workspace', isHistory ? 'Trip History' : 'My Trips'];

  if (isHistory) return crumbs;

  if (pathname === '/' || pathname === '/dashboard') {
    crumbs.push('Dashboard');
  } else if (pathname.includes('/dashboard')) {
    crumbs.push('Trip Dashboard');
  } else if (pathname.includes('/participants')) {
    crumbs.push('Participants');
  } else if (pathname.includes('/expenses')) {
    crumbs.push('Expenses');
  } else if (pathname.includes('/itinerary')) {
    crumbs.push('Itinerary');
  } else if (pathname.includes('/map')) {
    crumbs.push('Route Map');
  } else if (pathname.includes('/new')) {
    crumbs.push('New trip');
  } else if (pathname.endsWith('/edit')) {
    crumbs.push('Edit trip');
  } else if (/^\/trips\/[^/]+$/.test(pathname)) {
    crumbs.push('Trip details');
  }

  return crumbs;
}

export default function Topbar({ onMenu }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const { trip } = useActiveTrip();

  const urlSearch = searchParams.get('search') ?? '';
  const [query, setQuery] = useState(urlSearch);

  useEffect(() => {
    setQuery(urlSearch);
  }, [urlSearch]);

  const handleSearch = (value) => {
    setQuery(value);

    const params = new URLSearchParams(searchParams);

    if (value) params.set('search', value);
    else params.delete('search');

    if (location.pathname === '/trips') {
      navigate({ pathname: '/trips', search: params.toString() });
    } else {
      navigate({ pathname: '/trips', search: params.toString() });
    }
  };

  const crumbs = breadcrumbs(location.pathname);

  return (
    <div className="sticky top-0 z-20 mb-5 flex items-center justify-between gap-4 border-b border-line bg-page/90 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          className="icon-btn lg:hidden"
          onClick={onMenu}
          aria-label="Open menu"
        >
          <i className="ti ti-menu-2" />
        </button>

        <div className="crumbs hidden truncate sm:flex">
          {crumbs.map((crumb, index) => (
            <span key={crumb} className="flex items-center gap-2">
              {index > 0 && <i className="ti ti-chevron-right text-ink-3" />}
              {index === crumbs.length - 1 ? (
                <b>{crumb}</b>
              ) : (
                <span>{crumb}</span>
              )}
            </span>
          ))}
        </div>

        {trip && (
          <Link
            to={`/trips/${trip.id}/dashboard`}
            className="hidden items-center gap-1.5 rounded-full bg-tint px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-tint-hover md:inline-flex"
          >
            <i className="ti ti-luggage" />
            <span className="max-w-[160px] truncate">{trip.name}</span>
          </Link>
        )}
      </div>

      <div className="flex items-center gap-2">
        <label className="search hidden sm:flex">
          <i className="ti ti-search text-ink-3" />
          <input
            value={query}
            onChange={(event) => handleSearch(event.target.value)}
            placeholder="Search trips…"
            aria-label="Search trips"
          />
        </label>

        <button type="button" className="icon-btn relative" aria-label="Notifications">
          <i className="ti ti-bell" />
          <span className="absolute right-2.5 top-2 h-[7px] w-[7px] rounded-full bg-primary-2 ring-2 ring-surface" />
        </button>
      </div>
    </div>
  );
}
