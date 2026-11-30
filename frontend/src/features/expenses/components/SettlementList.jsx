import { useState } from 'react';

import Button from '../../../components/common/Button';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import EmptyState from '../../../components/common/EmptyState';
import { formatCurrency } from '../../../utils/formatCurrency';
import { formatDate } from '../../../utils/formatDate';

export default function SettlementList({
  settlements,
  participants,
  loading,
  onConfirm,
  onDelete,
}) {
  const [action, setAction] = useState(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState(null);

  const nameOf = (id) =>
    participants.find((person) => person.id === id)?.name ?? 'Participant';

  const runAction = async () => {
    setBusy(true);
    setActionError(null);

    try {
      if (action.type === 'confirm') {
        await onConfirm(action.settlement.id);
      } else {
        await onDelete(action.settlement.id);
      }

      setAction(null);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return null;

  if (settlements.length === 0) {
    return (
      <EmptyState
        title="No settlements recorded"
        description="Once balances are outstanding, record a settlement and confirm it here."
      />
    );
  }

  return (
    <>
      {actionError && (
        <p className="mb-4 rounded-xl bg-[#FDECEA] px-4 py-3 text-sm text-[#A33B31]">
          {actionError}
        </p>
      )}

      <ul className="space-y-2">
        {settlements.map((settlement) => {
          const fromId =
            settlement.from_member_id ?? settlement.from_friend_id;
          const toId = settlement.to_member_id ?? settlement.to_friend_id;

          return (
            <li
              key={settlement.id}
              className="surface flex flex-wrap items-center justify-between gap-3 rounded-xl px-3 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">
                  {nameOf(fromId)} → {nameOf(toId)}
                </p>
                <p className="text-xs text-ink-3">
                  {formatDate(settlement.settlement_date)} ·{' '}
                  {formatCurrency(settlement.amount)}
                  {settlement.notes ? ` · ${settlement.notes}` : ''}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    settlement.is_confirmed
                      ? 'bg-tint text-primary'
                      : 'bg-surface-2 text-ink-3'
                  }`}
                >
                  {settlement.is_confirmed ? 'Confirmed' : 'Pending'}
                </span>

                {!settlement.is_confirmed && (
                  <Button
                    variant="ghost"
                    className="px-3 py-1.5 text-xs"
                    onClick={() =>
                      setAction({ type: 'confirm', settlement })
                    }
                  >
                    Confirm
                  </Button>
                )}

                <button
                  type="button"
                  onClick={() => setAction({ type: 'delete', settlement })}
                  className="icon-btn h-8 w-8 text-sm hover:text-[#C0392B]"
                  aria-label="Delete settlement"
                >
                  <i className="ti ti-trash" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <ConfirmDialog
        open={action?.type === 'confirm'}
        title="Confirm this settlement?"
        message="The settlement will reduce the outstanding balance between these participants. Only confirmed settlements affect balances."
        confirmLabel="Confirm settlement"
        loading={busy}
        onCancel={() => setAction(null)}
        onConfirm={runAction}
      />

      <ConfirmDialog
        open={action?.type === 'delete'}
        title="Delete this settlement?"
        message="The settlement record will be removed and its balance impact reversed."
        confirmLabel="Delete"
        danger
        loading={busy}
        onCancel={() => setAction(null)}
        onConfirm={runAction}
      />
    </>
  );
}
