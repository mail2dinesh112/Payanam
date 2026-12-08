import { Link } from 'react-router-dom';

import Header from '../../../components/layout/Header';
import PageContainer from '../../../components/layout/PageContainer';
import { ROUTES } from '../../../utils/constants';
import HistoryList from '../components/HistoryList';
import useHistory from '../hooks/useHistory';

export default function HistoryPage() {
  const { history, loading, error } = useHistory();

  return (
    <PageContainer>
      <Header
        title="Trip History"
        subtitle="Completed and archived trips with their report summaries."
        actions={
          <Link to={ROUTES.trips} className="btn btn-ghost">
            <i className="ti ti-arrow-left" /> All trips
          </Link>
        }
      />

      <HistoryList trips={history} loading={loading} error={error} />
    </PageContainer>
  );
}
