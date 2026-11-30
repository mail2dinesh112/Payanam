import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import Header from '../../../components/layout/Header';
import PageContainer from '../../../components/layout/PageContainer';
import { ROUTES } from '../../../utils/constants';
import TripForm from '../components/TripForm';
import { tripEndpoints } from '../../../services/apiEndpoints';

export default function CreateTripPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleCreate = async (values) => {
    setLoading(true);
    setError(null);

    try {
      const created = await tripEndpoints.create(values);

      navigate(ROUTES.tripDetails(created.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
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
        title="Add New Trip"
        subtitle="Start with the basics — you can add destinations next."
        actions={
          <Link to={ROUTES.trips} className="btn btn-ghost">
            <i className="ti ti-arrow-left" /> Back to trips
          </Link>
        }
      />

      <PageContainer className="max-w-3xl">
        <div className="card p-6 shadow-sm sm:p-8">
          <TripForm
            onSubmit={handleCreate}
            submitLabel="Create trip"
            loading={loading}
            apiError={error}
          />
        </div>
      </PageContainer>
    </>
  );
}
