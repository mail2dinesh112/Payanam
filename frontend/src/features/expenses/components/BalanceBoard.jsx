import EmptyState from '../../../components/common/EmptyState';
import { formatCurrency } from '../../../utils/formatCurrency';
import { balanceLabel } from '../utils/expenseDisplay';

function balanceClass(value) {
  if (value > 0) return 'bg-tint text-primary-dark';
  if (value < 0) return 'bg-[#FDECEA] text-[#A33B31]';

  return 'bg-surface-2 text-ink-3';
}

export default function BalanceBoard({ balances, loading }) {
  if (loading || !balances) return null;

  const entries = [
    ...(balances.participants ?? []),
    ...(balances.families ?? []),
  ].sort((a, b) => b.balance - a.balance);

  if (entries.length === 0) {
    return (
      <EmptyState
        title="No participants yet"
        description="Add families or friends to this trip to see their balances."
      />
    );
  }

  return (
    <div className="space-y-6">
      <section className="card p-5">
        <h3 className="mb-1 text-lg font-extrabold text-ink">
          Participant balances
        </h3>
        <p className="mb-4 text-sm text-ink-2">
          Positive means they should receive money. Negative means they owe.
        </p>

        <ul className="space-y-2">
          {entries
            .filter((entry) => entry.type !== 'FAMILY')
            .map((entry) => (
              <li
                key={`${entry.type}-${entry.id}`}
                className="surface flex flex-wrap items-center justify-between gap-3 rounded-xl px-3 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">{entry.name}</p>
                  <p className="text-xs text-ink-3">
                    Paid {formatCurrency(entry.paid)} · Owes{' '}
                    {formatCurrency(entry.responsibility)}
                    {entry.settled_paid > 0 &&
                      ` · Settled ${formatCurrency(entry.settled_paid)}`}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-sm font-bold ${balanceClass(entry.balance)}`}
                >
                  {balanceLabel(entry.balance)}
                </span>
              </li>
            ))}
        </ul>
      </section>

      {(balances.families ?? []).length > 0 && (
        <section className="card p-5">
          <h3 className="mb-1 text-lg font-extrabold text-ink">
            Family responsibilities
          </h3>
          <p className="mb-4 text-sm text-ink-2">
            Family expenses are tracked at family level, not per member.
          </p>

          <ul className="space-y-2">
            {balances.families.map((entry) => (
              <li
                key={`family-${entry.id}`}
                className="surface flex flex-wrap items-center justify-between gap-3 rounded-xl px-3 py-3"
              >
                <div>
                  <p className="font-semibold text-ink">{entry.name}</p>
                  <p className="text-xs text-ink-3">
                    Responsibility {formatCurrency(entry.responsibility)}
                  </p>
                </div>
                <span className="rounded-full bg-surface-2 px-3 py-1 text-sm font-bold text-ink-3">
                  {balanceLabel(entry.balance)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
