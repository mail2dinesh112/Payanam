import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import EmptyState from '../../../components/common/EmptyState';
import Loader from '../../../components/common/Loader';
import Header from '../../../components/layout/Header';
import PageContainer from '../../../components/layout/PageContainer';
import { tripEndpoints } from '../../../services/apiEndpoints';
import { ROUTES } from '../../../utils/constants';
import RouteList from '../components/RouteList';
import RouteMap from '../components/RouteMap';
import RouteSummary from '../components/RouteSummary';
import useRoute from '../hooks/useRoute';

export default function MapPage() {
  const { tripId } = useParams();

  const [trip, setTrip] = useState(null);
  const [tripError, setTripError] = useState(null);

  const routeData = useRoute(tripId);

  useEffect(() => {
    let active = true;

    setTrip(null);
    setTripError(null);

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
        if (active) setTripError(err.message);
      });

    return () => {
      active = false;
    };
  }, [tripId]);

  return (
    <PageContainer>
      <Header
        eyebrow={
          <>
            Workspace · <b className="font-semibold text-ink">My Trips</b>
            {trip && (
              <>
                {' · '}
                <b className="font-semibold text-ink">{trip.name}</b>
              </>
            )}
          </>
        }
        title="Route Map"
        subtitle="See your destinations connected in travel order, with distance and time estimates."
        actions={
          <Link to={ROUTES.tripDetails(tripId)} className="btn btn-ghost">
            <i className="ti ti-arrow-left" /> Back to trip
          </Link>
        }
      />

      {!trip ? (
        tripError ? (
          <EmptyState title="Trip not found" description={tripError} />
        ) : (
          <Loader label="Loading trip…" />
        )
      ) : (
        <>
          <RouteSummary
            route={routeData.route}
            loading={routeData.loading}
          />

          {routeData.error && (
            <p className="mb-4 rounded-xl border border-[#F3C7C2] bg-[#FDECEA] px-4 py-3 text-sm text-[#A33B31]">
              {routeData.error}
            </p>
          )}

          <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
            <div>
              <RouteMap
                destinations={routeData.route?.destinations ?? []}
              />
              <p className="mt-2 text-xs text-ink-3">
                Distances are straight-line estimates. Travel time assumes an
                average speed of {routeData.route?.average_speed_kmh ?? 60}{' '}
                km/h and is only a guide.
              </p>
            </div>

            <RouteList
              route={routeData.route}
              loading={routeData.loading}
              error={routeData.error}
            />
          </div>
        </>
      )}
    </PageContainer>
  );
}
