import { formatCurrency } from '../../../utils/formatCurrency';

function MiniStat({ label, value, accent }) {
  return (
    <div className="surface rounded-xl px-3 py-2.5">
      <p className="text-xs text-ink-3">{label}</p>
      <p className={`text-base font-bold ${accent ?? 'text-ink'}`}>
        {value}
      </p>
    </div>
  );
}

export default function FinancialSummary({ financial }) {
  const participants = financial?.participants ?? [];

  return (
    <section className="card p-5">
      <h2 className="text-lg font-extrabold text-ink">Financial position</h2>
      <p className="mb-4 text-sm text-ink-2">
        Balances reflect recorded expenses and confirmed settlements
      </p>

      <div className="mb-4 grid gap-2 sm:grid-cols-3">
        <MiniStat
          label="Total paid by participants"
          value={formatCurrency(financial?.total_paid ?? 0)}
        />
        <MiniStat
          label="Confirmed settlements"
          value={financial?.confirmed_settlements ?? 0}
          accent="text-primary"
        />
        <MiniStat
          label="Pending settlements"
          value={financial?.pending_settlements ?? 0}
          accent="text-ink-2"
        />
      </div>

      {participants.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-3 py-4 text-center text-xs text-ink-3">
          No participant balances yet.
        </p>
      ) : (
        <ul className="space-y-2">
          {participants.map((person) => {
            const balance = Number(person.balance ?? 0);

            return (
              <li
                key={`${person.type}-${person.id}`}
                className="surface flex items-center justify-between gap-3 rounded-xl px-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {person.name}
                  </p>
                  <p className="text-xs text-ink-3">
                    Paid {formatCurrency(person.paid)} · Owes{' '}
                    {formatCurrency(person.responsibility)}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                    balance > 0
                      ? 'bg-tint text-primary'
                      : balance < 0
                        ? 'bg-[#FDECEA] text-[#A33B31]'
                        : 'bg-surface-2 text-ink-3'
                  }`}
                >
                  {formatCurrency(balance)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
