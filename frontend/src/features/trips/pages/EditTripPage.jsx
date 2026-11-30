import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import EmptyState from '../../../components/common/EmptyState';
import Loader from '../../../components/common/Loader';
import Header from '../../../components/layout/Header';
import PageContainer from '../../../components/layout/PageContainer';
import { tripEndpoints } from '../../../services/apiEndpoints';
import { ROUTES } from '../../../utils/constants';
import TripForm from '../components/TripForm';

function toFormValues(trip) {
  return {
    name: trip.name ?? '',
    trip_type: trip.trip_type ?? 'FAMILY',
    starting_location: trip.starting_location ?? '',
    start_date: trip.start_date ?? '',
    end_date: trip.end_date ?? '',
    estimated_budget: trip.estimated_budget ?? '',
    description: trip.description ?? '',
  };
}

export default function EditTripPage() {
  const { tripId } = useParams();
  const navigate = useNavigate();

  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError(null);

    tripEndpoints
      .get(tripId)
      .then((data) => {
        if (active) setTrip(data);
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

  const handleUpdate = async (values) => {
    setSaving(true);
    setError(null);

    try {
      await tripEndpoints.update(tripId, values);

      navigate(ROUTES.tripDetails(tripId));
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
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
        title="Edit Trip"
        subtitle="Keep the plan up to date — your destinations stay untouched."
        actions={
          <Link to={ROUTES.tripDetails(tripId)} className="btn btn-ghost">
            <i className="ti ti-arrow-left" /> Back to trip
          </Link>
        }
      />

      <PageContainer className="max-w-3xl">
        {loading ? (
          <Loader label="Loading trip…" />
        ) : !trip ? (
          <EmptyState title="Trip not found" description={error} />
        ) : (
          <div className="card p-6 shadow-sm sm:p-8">
            <TripForm
              initialValues={toFormValues(trip)}
              onSubmit={handleUpdate}
              submitLabel="Save changes"
              loading={saving}
              apiError={error}
            />
          </div>
        )}
      </PageContainer>
    </>
  );
}
