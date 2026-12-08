import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import EmptyState from '../../../components/common/EmptyState';
import Header from '../../../components/layout/Header';
import Loader from '../../../components/common/Loader';
import PageContainer from '../../../components/layout/PageContainer';
import { ROUTES } from '../../../utils/constants';
import { useActiveTrip } from '../../../app/activeTripContext';
import { participantEndpoints } from '../../participants/services/participantService';
import OverviewCharts from '../components/OverviewCharts';
import OverviewFilters from '../components/OverviewFilters';
import OverviewKpis from '../components/OverviewKpis';
import OverviewReports from '../components/OverviewReports';
import useDashboardOverview from '../hooks/useDashboardOverview';

export default function GlobalDashboardPage() {
  const location = useLocation();

  const { tripId, selectTrip, clearTrip } = useActiveTrip();

  const [familyId, setFamilyId] = useState('');
  const [families, setFamilies] = useState([]);

  const { overview, trips, loading, error } = useDashboardOverview(
    tripId,
    familyId || undefined,
  );

  useEffect(() => {
    setFamilyId('');
  }, [tripId]);

  useEffect(() => {
    if (!tripId) {
      setFamilies([]);
      return undefined;
    }

    let active = true;

    participantEndpoints
      .families(tripId)
      .then((data) => {
        if (active) {
          const options = (Array.isArray(data) ? data : []).map(
            (link) => ({
              id: link.family?.id,
              name: link.family?.name,
            }),
          );

          setFamilies(options);
        }
      })
      .catch(() => {
        if (active) setFamilies([]);
      });

    return () => {
      active = false;
    };
  }, [tripId]);

  const handleTripChange = (id) => {
    setFamilyId('');

    if (id) selectTrip(id);
    else clearTrip();
  };

  const needTrip = Boolean(location.state?.needTrip);

  return (
    <PageContainer>
      <Header
        title="Dashboard"
        subtitle="A clear view of every trip — select one to unlock trip modules."
        actions={
          <Link to={ROUTES.trips} className="btn btn-ghost">
            <i className="ti ti-luggage" /> Manage trips
          </Link>
        }
      />

      {needTrip && (
        <p className="mb-4 rounded-xl border border-line bg-surface-2 px-4 py-3 text-sm text-ink-2">
          Select a trip to open that module. Trip-dependent pages are available
          only after a trip is selected.
        </p>
      )}

      {error ? (
        <EmptyState title="Couldn't load dashboard" description={error} />
      ) : loading ? (
        <Loader label="Loading your dashboard…" />
      ) : !overview || overview.kpis.total_trips === 0 ? (
        <EmptyState
          title="No trips yet"
          description="Create your first trip to start planning and tracking your journeys."
          action={
            <Link to={ROUTES.createTrip} className="btn btn-primary">
              <i className="ti ti-plus" /> Create a trip
            </Link>
          }
        />
      ) : (
        <>
          <OverviewFilters
            trips={trips}
            families={families}
            tripId={tripId}
            familyId={familyId}
            onTripChange={handleTripChange}
            onFamilyChange={setFamilyId}
          />

          <OverviewKpis kpis={overview.kpis} loading={loading} />

          <div className="mb-6">
            <OverviewCharts charts={overview.charts} />
          </div>

          <OverviewReports reports={overview.reports} />
        </>
      )}
    </PageContainer>
  );
}
