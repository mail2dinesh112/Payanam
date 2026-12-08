import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { useActiveTrip } from '../../../app/activeTripContext';
import EmptyState from '../../../components/common/EmptyState';
import Loader from '../../../components/common/Loader';
import Header from '../../../components/layout/Header';
import PageContainer from '../../../components/layout/PageContainer';
import { tripEndpoints } from '../../../services/apiEndpoints';
import { formatCurrency } from '../../../utils/formatCurrency';
import { formatDate } from '../../../utils/formatDate';
import { ROUTES } from '../../../utils/constants';
import DestinationList from '../../destinations/components/DestinationList';
import useDestinations from '../../destinations/hooks/useDestinations';
import TripActions from '../components/TripActions';
import TripStatusBadge from '../components/TripStatusBadge';

export default function TripDetailsPage() {
  const { tripId } = useParams();
  const navigate = useNavigate();
  const { tripId: activeTripId, clearTrip } = useActiveTrip();

  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState(null);

  const destinations = useDestinations(tripId);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError(null);

    tripEndpoints
      .get(tripId)
      .then((data) => {
        if (active) {
          setTrip(data);

          try {
            localStorage.setItem('payanam-last-trip', tripId);
          } catch {
            // Storage is optional.
          }
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [tripId]);

  const runTripAction = async (action) => {
    setBusy(true);
    setActionError(null);

    try {
      await action();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleArchive = () =>
    runTripAction(async () => {
      await tripEndpoints.archive(tripId);
      setTrip((previous) => ({ ...previous, is_archived: true }));
    });

  const handleRestore = () =>
    runTripAction(async () => {
      await tripEndpoints.restore(tripId);
      setTrip((previous) => ({ ...previous, is_archived: false }));
    });

  const handleDelete = async () => {
    setBusy(true);

    try {
      await tripEndpoints.remove(tripId);

      if (activeTripId === tripId) clearTrip();

      navigate(ROUTES.trips);
    } catch (err) {
      setActionError(err.message);
      setBusy(false);
    }
  };

  return (
    <>
      <Header
        eyebrow={
          <>
            Workspace · <b className="font-semibold text-ink">My Trips</b>
          </>
        }
        title={trip?.name ?? 'Trip details'}
        subtitle="Everything about this journey, in one place."
        actions={
          <>
            <Link to={ROUTES.dashboard(tripId)} className="btn btn-ghost">
              <i className="ti ti-layout-dashboard" /> Dashboard
            </Link>
            <Link to={ROUTES.participants(tripId)} className="btn btn-ghost">
              <i className="ti ti-users" /> Participants
            </Link>
            <Link to={ROUTES.expenses(tripId)} className="btn btn-ghost">
              <i className="ti ti-wallet" /> Expenses
            </Link>
            <Link to={ROUTES.itinerary(tripId)} className="btn btn-ghost">
              <i className="ti ti-route" /> Itinerary
            </Link>
            <Link to={ROUTES.map(tripId)} className="btn btn-ghost">
              <i className="ti ti-map" /> Route Map
            </Link>
            <Link to={ROUTES.trips} className="btn btn-ghost">
              <i className="ti ti-arrow-left" /> All trips
            </Link>
          </>
        }
      />

      <PageContainer className="space-y-6">
        {actionError && (
          <p className="rounded-xl bg-[#FDECEA] px-4 py-3 text-sm text-[#C0392B]">
            {actionError}
          </p>
        )}

        {loading ? (
          <Loader label="Loading trip details…" />
        ) : !trip ? (
          <EmptyState title="Trip not found" description={error} />
        ) : (
          <>
            <section className="card p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-tint px-3 py-1 text-xs font-bold uppercase tracking-wide text-primary">
                      {trip.trip_type === 'FAMILY' ? 'Family' : 'Friends'}
                    </span>
                    <TripStatusBadge trip={trip} status={trip.status} />
                    {trip.is_archived && (
                      <span className="rounded-full bg-surface-2 px-3 py-1 text-xs font-bold text-ink-3">
                        Archived
                      </span>
                    )}
                  </div>

                  <p className="flex items-center gap-1.5 text-sm text-ink-2">
                    <i className="ti ti-map-pin text-primary-2" />
                    From {trip.starting_location}
                  </p>
                  <p className="flex items-center gap-1.5 text-sm text-ink-2">
                    <i className="ti ti-calendar text-primary-2" />
                    {formatDate(trip.start_date)} → {formatDate(trip.end_date)}
                  </p>
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-primary">
                    <i className="ti ti-wallet" />
                    Est. budget: {formatCurrency(trip.estimated_budget)}
                  </p>
                  {trip.description && (
                    <p className="max-w-2xl pt-2 text-sm leading-relaxed text-ink-2">
                      {trip.description}
                    </p>
                  )}
                </div>

                <TripActions
                  trip={trip}
                  busy={busy}
                  onEdit={() => navigate(ROUTES.editTrip(tripId))}
                  onArchive={handleArchive}
                  onRestore={handleRestore}
                  onDelete={handleDelete}
                />
              </div>
            </section>

            <DestinationList
              destinations={destinations.destinations}
              loading={destinations.loading}
              error={destinations.error}
              onAdd={destinations.addDestination}
              onUpdate={destinations.updateDestination}
              onRemove={destinations.removeDestination}
              onReorder={destinations.reorderDestinations}
            />
          </>
        )}
      </PageContainer>
    </>
  );
}
