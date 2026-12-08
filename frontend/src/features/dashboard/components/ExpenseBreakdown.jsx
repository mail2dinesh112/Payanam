import { formatCurrency } from '../../../utils/formatCurrency';

const CATEGORIES = [
  { key: 'individual', label: 'Individual expenses', icon: 'ti-user', color: '#0F6E6A' },
  { key: 'family', label: 'Family expenses', icon: 'ti-home', color: '#3B5B9A' },
  { key: 'common', label: 'Common expenses', icon: 'ti-users-group', color: '#B7791F' },
];

export default function ExpenseBreakdown({ expenses }) {
  const total = Number(expenses?.total ?? 0);

  return (
    <section className="card p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-ink">Expense overview</h2>
          <p className="text-sm text-ink-2">Totals by expense category</p>
        </div>
        <span className="text-lg font-bold text-ink">
          {formatCurrency(total)}
        </span>
      </div>

      <div className="space-y-3">
        {CATEGORIES.map((category) => {
          const value = Number(expenses?.[category.key] ?? 0);
          const percentage = total > 0 ? (value / total) * 100 : 0;

          return (
            <div key={category.key}>
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="inline-flex items-center gap-1.5 text-ink-2">
                  <i className={`ti ${category.icon}`} style={{ color: category.color }} />
                  {category.label}
                </span>
                <span className="font-semibold text-ink">
                  {formatCurrency(value)}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-tint">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${percentage}%`,
                    backgroundColor: category.color,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
