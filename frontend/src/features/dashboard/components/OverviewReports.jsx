import { useNavigate } from 'react-router-dom';

import { formatCurrency } from '../../../utils/formatCurrency';
import { formatDate } from '../../../utils/formatDate';
import { ROUTES } from '../../../utils/constants';
import { useActiveTrip } from '../../../app/activeTripContext';

export default function OverviewReports({ reports }) {
  const navigate = useNavigate();
  const { selectTrip } = useActiveTrip();

  const openTrip = (tripId) => {
    selectTrip(tripId);
    navigate(ROUTES.dashboard(tripId));
  };

  const recentTrips = reports?.recent_trips ?? [];
  const activities = reports?.recent_activities ?? [];

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="card p-5">
        <h3 className="text-base font-extrabold text-ink">Recent trips</h3>
        <p className="text-xs text-ink-3">Open a trip to load its modules</p>

        {recentTrips.length === 0 ? (
          <p className="py-6 text-center text-xs text-ink-3">
            No trips yet.
          </p>
        ) : (
          <ul className="mt-4 space-y-2">
            {recentTrips.map((trip) => (
              <li key={trip.trip_id}>
                <button
                  type="button"
                  onClick={() => openTrip(trip.trip_id)}
                  className="surface flex w-full flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left transition-colors hover:border-primary/30"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {trip.name}
                    </p>
                    <p className="text-xs text-ink-3">
                      {formatDate(trip.start_date)} · {trip.status}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-primary">
                    {formatCurrency(trip.expenses)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card p-5">
        <h3 className="text-base font-extrabold text-ink">
          Recent activity
        </h3>
        <p className="text-xs text-ink-3">Latest recorded expenses</p>

        {activities.length === 0 ? (
          <p className="py-6 text-center text-xs text-ink-3">
            No expenses recorded yet.
          </p>
        ) : (
          <ul className="mt-4 space-y-2">
            {activities.map((activity) => (
              <li
                key={activity.id}
                className="surface flex items-center justify-between gap-3 rounded-xl px-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {activity.name}
                  </p>
                  <p className="truncate text-xs text-ink-3">
                    {activity.trip_name} · {formatDate(activity.date)}
                  </p>
                </div>
                <span className="shrink-0 text-xs font-bold text-ink">
                  {formatCurrency(activity.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card p-5 lg:col-span-2">
        <h3 className="text-base font-extrabold text-ink">
          Trip statistics
        </h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="surface rounded-xl px-3 py-3">
            <p className="text-xs text-ink-3">Average expense per trip</p>
            <p className="text-lg font-bold text-ink">
              {reports?.average_expense_per_trip === null ||
              reports?.average_expense_per_trip === undefined
                ? 'Unavailable'
                : formatCurrency(reports.average_expense_per_trip)}
            </p>
          </div>
          <div className="surface rounded-xl px-3 py-3">
            <p className="text-xs text-ink-3">Trips with expenses</p>
            <p className="text-lg font-bold text-ink">
              {reports?.trips_with_expenses ?? 0}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
