import { formatCurrency } from '../../../utils/formatCurrency';
import { formatDistance } from '../../maps/utils/routeDisplay';

function BarChart({ title, subtitle, data, labelKey, valueKey, format, colour }) {
  const rows = (data ?? []).filter(
    (row) => row[valueKey] !== null && row[valueKey] !== undefined,
  );

  const max = Math.max(
    1,
    ...rows.map((row) => Number(row[valueKey] ?? 0)),
  );

  return (
    <section className="card p-5">
      <h3 className="text-base font-extrabold text-ink">{title}</h3>
      {subtitle && <p className="text-xs text-ink-3">{subtitle}</p>}

      {rows.length === 0 ? (
        <p className="py-6 text-center text-xs text-ink-3">
          No data available yet.
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          {rows.map((row, index) => (
            <div key={`${row[labelKey]}-${index}`}>
              <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-medium text-ink-2">
                  {row[labelKey]}
                </span>
                <span className="shrink-0 font-semibold text-ink">
                  {format(row[valueKey])}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-tint">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${(Number(row[valueKey]) / max) * 100}%`,
                    backgroundColor: colour,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function DonutChart({ title, values }) {
  const entries = Object.entries(values ?? {});

  const total = entries.reduce(
    (sum, [, value]) => sum + Number(value ?? 0),
    0,
  );

  const colours = ['#0F6E6A', '#3B5B9A', '#B7791F'];

  let offset = 0;

  const stops = entries.map(([key, value], index) => {
    const share = total > 0 ? (Number(value) / total) * 100 : 0;

    const stop = `${colours[index % colours.length]} ${offset}% ${offset + share}%`;

    offset += share;

    return stop;
  });

  return (
    <section className="card p-5">
      <h3 className="text-base font-extrabold text-ink">{title}</h3>
      <p className="text-xs text-ink-3">Expense category breakdown</p>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-6">
        <div
          className="h-32 w-32 rounded-full"
          style={{
            background: total > 0
              ? `conic-gradient(${stops.join(', ')})`
              : '#E3F2F0',
          }}
          role="img"
          aria-label="Expense category breakdown"
        />

        <div className="space-y-2">
          {entries.map(([key, value], index) => (
            <div key={key} className="flex items-center gap-2 text-xs">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: colours[index % colours.length] }}
              />
              <span className="capitalize text-ink-2">{key.toLowerCase()}</span>
              <span className="font-semibold text-ink">
                {formatCurrency(value)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function OverviewCharts({ charts }) {
  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-2">
        <DonutChart
          title="Expense categories"
          values={charts?.expense_categories}
        />
        <BarChart
          title="Trip-wise expenses"
          data={charts?.trip_expenses}
          labelKey="trip_name"
          valueKey="total"
          format={formatCurrency}
          colour="#0F6E6A"
        />
        <BarChart
          title="Travelers per trip"
          data={charts?.traveler_distribution}
          labelKey="trip_name"
          valueKey="travelers"
          format={(value) => `${value} people`}
          colour="#13887F"
        />
        <BarChart
          title="Travelers per family"
          data={charts?.family_travelers}
          labelKey="family_name"
          valueKey="travelers"
          format={(value) => `${value} members`}
          colour="#3B5B9A"
        />
        <BarChart
          title="Travel distance by trip"
          subtitle="Unavailable distances are not plotted"
          data={charts?.distance_by_trip}
          labelKey="trip_name"
          valueKey="distance_km"
          format={formatDistance}
          colour="#B7791F"
        />
        <BarChart
          title="Monthly expenses"
          data={charts?.monthly_expenses}
          labelKey="month"
          valueKey="total"
          format={formatCurrency}
          colour="#0F6E6A"
        />
      </div>
    </div>
  );
}
