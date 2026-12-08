import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import EmptyState from '../../../components/common/EmptyState';
import Loader from '../../../components/common/Loader';
import Header from '../../../components/layout/Header';
import PageContainer from '../../../components/layout/PageContainer';
import { tripEndpoints } from '../../../services/apiEndpoints';
import { ROUTES } from '../../../utils/constants';
import useItinerary from '../hooks/useItinerary';
import ItineraryTimeline from '../components/ItineraryTimeline';

function StatTile({ icon, label, value }) {
  return (
    <div className="card flex items-center gap-3 p-4">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-tint text-xl text-primary">
        <i className={`ti ${icon}`} />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-ink-3">{label}</p>
        <p className="text-xl font-bold leading-tight text-ink">
          {value}
        </p>
      </div>
    </div>
  );
}

export default function ItineraryPage() {
  const { tripId } = useParams();

  const [trip, setTrip] = useState(null);
  const [tripError, setTripError] = useState(null);

  const itinerary = useItinerary(tripId);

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

  const destinations = itinerary.itinerary?.destinations ?? [];

  const mappedCount = destinations.filter(
    (destination) => destination.maps_link,
  ).length;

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
        title="Itinerary"
        subtitle="Arrange your destinations and sightseeing places in travel order."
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
          <div className="mb-2 grid grid-cols-3 gap-3">
            <StatTile
              icon="ti-map-pin"
              label="Destinations"
              value={itinerary.loading ? '—' : destinations.length}
            />
            <StatTile
              icon="ti-landmark"
              label="Sightseeing places"
              value={
                itinerary.loading
                  ? '—'
                  : (itinerary.itinerary?.place_count ?? 0)
              }
            />
            <StatTile
              icon="ti-external-link"
              label="Mapped stops"
              value={itinerary.loading ? '—' : mappedCount}
            />
          </div>

          {itinerary.error && (
            <p className="mb-4 rounded-xl border border-[#F3C7C2] bg-[#FDECEA] px-4 py-3 text-sm text-[#A33B31]">
              {itinerary.error}
            </p>
          )}

          {itinerary.loading ? (
            <Loader label="Loading itinerary…" />
          ) : (
            <ItineraryTimeline
              destinations={destinations}
              onAddDestination={itinerary.addDestination}
              onUpdateDestination={itinerary.updateDestination}
              onRemoveDestination={itinerary.removeDestination}
              onReorderDestinations={itinerary.reorderDestinations}
              onAddPlace={itinerary.addPlace}
              onUpdatePlace={itinerary.updatePlace}
              onRemovePlace={itinerary.removePlace}
              onReorderPlaces={itinerary.reorderPlaces}
            />
          )}
        </>
      )}
    </PageContainer>
  );
}
