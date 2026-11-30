import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import Button from '../../../components/common/Button';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import EmptyState from '../../../components/common/EmptyState';
import Loader from '../../../components/common/Loader';
import Modal from '../../../components/common/Modal';
import Header from '../../../components/layout/Header';
import PageContainer from '../../../components/layout/PageContainer';
import { tripEndpoints } from '../../../services/apiEndpoints';
import { ROUTES } from '../../../utils/constants';
import BalanceBoard from '../components/BalanceBoard';
import ExpenseForm from '../components/ExpenseForm';
import ExpenseList from '../components/ExpenseList';
import ExpenseSummary from '../components/ExpenseSummary';
import SettlementForm from '../components/SettlementForm';
import SettlementList from '../components/SettlementList';
import useExpenses from '../hooks/useExpenses';

const CATEGORY_CHIPS = [
  { key: 'ALL', label: 'All' },
  { key: 'INDIVIDUAL', label: 'Individual' },
  { key: 'FAMILY', label: 'Family' },
  { key: 'COMMON', label: 'Common' },
];

export default function ExpensesPage() {
  const { tripId } = useParams();

  const [trip, setTrip] = useState(null);
  const [tripError, setTripError] = useState(null);
  const [tab, setTab] = useState('expenses');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [dialog, setDialog] = useState(null);
  const [selected, setSelected] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState(null);

  const data = useExpenses(tripId, trip?.trip_type);

  useEffect(() => {
    let active = true;

    setTrip(null);
    setTripError(null);

    tripEndpoints
      .get(tripId)
      .then((result) => {
        if (active) {
          setTrip(result);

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

  const closeDialog = () => {
    setDialog(null);
    setSelected(null);
    setFormError(null);
  };

  const run = async (action) => {
    setBusy(true);
    setFormError(null);

    try {
      await action();
      closeDialog();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const runDelete = async () => {
    setBusy(true);

    try {
      await data.deleteExpense(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setBusy(false);
    }
  };

  const visibleExpenses =
    categoryFilter === 'ALL'
      ? data.expenses
      : data.expenses.filter(
          (expense) => expense.category === categoryFilter,
        );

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
        title="Expenses"
        subtitle="Record expenses, split common costs, and settle up."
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
          <ExpenseSummary
            balances={data.balances}
            loading={data.loading}
          />

          <div className="mb-4 flex flex-wrap gap-2">
            <button
              type="button"
              className={`chip ${tab === 'expenses' ? 'on' : ''}`}
              onClick={() => setTab('expenses')}
            >
              Expenses
            </button>
            <button
              type="button"
              className={`chip ${tab === 'balances' ? 'on' : ''}`}
              onClick={() => setTab('balances')}
            >
              Balances & settlements
            </button>
          </div>

          {data.error && (
            <p className="mb-4 rounded-xl border border-[#F3C7C2] bg-[#FDECEA] px-4 py-3 text-sm text-[#A33B31]">
              {data.error}
            </p>
          )}

          {tab === 'expenses' ? (
            <>
              <div className="row">
                <h3>Expenses</h3>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="chips">
                    {CATEGORY_CHIPS.map((chip) => (
                      <button
                        key={chip.key}
                        type="button"
                        className={`chip ${categoryFilter === chip.key ? 'on' : ''}`}
                        onClick={() => setCategoryFilter(chip.key)}
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                  <Button onClick={() => setDialog('new')}>
                    <i className="ti ti-plus" /> New expense
                  </Button>
                </div>
              </div>

              <ExpenseList
                expenses={visibleExpenses}
                participants={data.participants}
                families={data.families}
                loading={data.loading}
                error={data.error}
                onEdit={(expense) => {
                  setSelected(expense);
                  setDialog('edit');
                }}
                onDelete={(expense) => setDeleteTarget(expense)}
                action={
                  <Button onClick={() => setDialog('new')}>
                    <i className="ti ti-plus" /> Add expense
                  </Button>
                }
              />
            </>
          ) : (
            <>
              <BalanceBoard balances={data.balances} loading={data.loading} />

              <div className="row">
                <h3>Settlements</h3>
                <Button onClick={() => setDialog('settlement')}>
                  <i className="ti ti-plus" /> Record settlement
                </Button>
              </div>

              <SettlementList
                settlements={data.settlements}
                participants={data.participants}
                loading={data.loading}
                onConfirm={data.confirmSettlement}
                onDelete={data.deleteSettlement}
              />
            </>
          )}
        </>
      )}

      {/* New / edit expense */}
      <Modal
        open={dialog === 'new' || dialog === 'edit'}
        onClose={closeDialog}
        title={dialog === 'edit' ? 'Edit expense' : 'New expense'}
        size="lg"
      >
        <ExpenseForm
          tripType={trip?.trip_type}
          participants={data.participants}
          families={data.families}
          initialValues={selected ?? undefined}
          busy={busy}
          error={formError}
          onCancel={closeDialog}
          onSubmit={(payload) =>
            run(() =>
              dialog === 'edit'
                ? data.updateExpense(selected.id, payload)
                : data.createExpense(payload),
            )
          }
        />
      </Modal>

      {/* Settlement */}
      <Modal
        open={dialog === 'settlement'}
        onClose={closeDialog}
        title="Record a settlement"
      >
        <SettlementForm
          tripType={trip?.trip_type}
          participants={data.participants}
          busy={busy}
          error={formError}
          onCancel={closeDialog}
          onSubmit={(payload) => run(() => data.addSettlement(payload))}
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this expense?"
        message={`"${deleteTarget?.name ?? 'This expense'}" will be removed and its balance impact reversed.`}
        confirmLabel="Delete"
        danger
        loading={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={runDelete}
      />
    </PageContainer>
  );
}
