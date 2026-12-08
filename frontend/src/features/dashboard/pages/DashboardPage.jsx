import { Link, useParams } from 'react-router-dom';

import EmptyState from '../../../components/common/EmptyState';
import Loader from '../../../components/common/Loader';
import Header from '../../../components/layout/Header';
import PageContainer from '../../../components/layout/PageContainer';
import { ROUTES } from '../../../utils/constants';
import DashboardInfo from '../components/DashboardInfo';
import DashboardStats from '../components/DashboardStats';
import ExpenseBreakdown from '../components/ExpenseBreakdown';
import FamilyExpenseSummary from '../components/FamilyExpenseSummary';
import FinancialSummary from '../components/FinancialSummary';
import useDashboard from '../hooks/useDashboard';

export default function DashboardPage() {
  const { tripId } = useParams();

  const { dashboard, loading, error } = useDashboard(tripId);
  const trip = dashboard?.trip;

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
        title="Trip Dashboard"
        subtitle="Trip information, participants, expenses and travel distance in one place."
        actions={
          <Link to={ROUTES.tripDetails(tripId)} className="btn btn-ghost">
            <i className="ti ti-arrow-left" /> Trip details
          </Link>
        }
      />

      {loading ? (
        <Loader label="Loading dashboard…" />
      ) : error || !trip ? (
        <EmptyState
          title="Couldn't load dashboard"
          description={error || 'Trip information is unavailable.'}
        />
      ) : (
        <>
          <DashboardStats dashboard={dashboard} loading={loading} />

          <div className="mb-6">
            <DashboardInfo trip={trip} />
          </div>

          <div className="mb-6 grid gap-5 xl:grid-cols-2">
            <ExpenseBreakdown expenses={dashboard.expenses} />
            <FinancialSummary financial={dashboard.financial} />
          </div>

          {trip.trip_type === 'FAMILY' && (
            <div id="reports" className="mb-6 scroll-mt-24">
              <FamilyExpenseSummary
                families={dashboard.family_summary}
              />
            </div>
          )}

          {dashboard.route.availability !== 'available' && (
            <p className="rounded-xl border border-line bg-surface-2 px-4 py-3 text-sm text-ink-2">
              Distance information is unavailable for this trip. Destination
              management remains available in the itinerary.
            </p>
          )}
        </>
      )}
    </PageContainer>
  );
}
