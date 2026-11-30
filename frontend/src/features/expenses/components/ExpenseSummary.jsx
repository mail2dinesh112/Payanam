import { formatCurrency } from '../../../utils/formatCurrency';

function totalFor(entries, positive) {
  return entries.reduce((total, entry) => {
    const value = Number(entry.balance ?? 0);

    return positive ? total + Math.max(0, value) : total + Math.max(0, -value);
  }, 0);
}

export default function ExpenseSummary({ balances, loading }) {
  const participants = balances?.participants ?? [];

  const tiles = [
    {
      label: 'Total spent',
      value: formatCurrency(balances?.total_expenses ?? 0),
      icon: 'ti-wallet',
    },
    {
      label: 'To receive',
      value: formatCurrency(totalFor(participants, true)),
      icon: 'ti-arrow-down-left-circle',
    },
    {
      label: 'To pay',
      value: formatCurrency(totalFor(participants, false)),
      icon: 'ti-arrow-up-right-circle',
    },
    {
      label: 'Confirmed settlements',
      value: balances?.confirmed_settlement_count ?? 0,
      icon: 'ti-circle-check',
    },
  ];

  return (
    <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {tiles.map((tile) => (
        <div key={tile.label} className="card flex items-center gap-3 p-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-tint text-xl text-primary">
            <i className={`ti ${tile.icon}`} />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-medium text-ink-3">{tile.label}</p>
            <p className="truncate text-lg font-bold leading-tight text-ink">
              {loading ? '—' : tile.value}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
