import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

import PageContainer from '../../../components/layout/PageContainer';
import { ROUTES } from '../../../utils/constants';
import DashboardHero from '../components/DashboardHero';
import TripFilters from '../components/TripFilters';
import TripList from '../components/TripList';
import useTrips from '../hooks/useTrips';

export default function TripsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const history = searchParams.get('history') === 'true';
  const search = searchParams.get('search') ?? '';

  const { trips, loading, error, filters, setFilter, clearFilters } = useTrips({
    include_archived: history,
    search,
  });

  useEffect(() => {
    setFilter('include_archived', history);
    setFilter('search', search);
  }, [history, search, setFilter]);

  const clearAll = () => {
    clearFilters();

    if (searchParams.has('search')) {
      const params = new URLSearchParams(searchParams);
      params.delete('search');
      setSearchParams(params);
    }
  };

  return (
    <PageContainer>
      <DashboardHero />

      <div className="row">
        <h3>Your trips</h3>
        <TripFilters
          filters={filters}
          setFilter={setFilter}
          clearFilters={clearAll}
        />
      </div>

      {error && (
        <p className="mb-4 rounded-xl border border-[#F3C7C2] bg-[#FDECEA] px-4 py-3 text-sm text-[#A33B31]">
          {error}
        </p>
      )}

      <TripList
        trips={trips}
        loading={loading}
        error={error}
        onCreate={ROUTES.createTrip}
        action={
          <button type="button" className="btn btn-ghost" onClick={clearAll}>
            Reset filters
          </button>
        }
      />
    </PageContainer>
  );
}
