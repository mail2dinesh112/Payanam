export default function ParticipantSummary({ summary, tripType, loading }) {
  const tiles =
    tripType === 'FAMILY'
      ? [
          { label: 'Families', value: summary?.families ?? 0, icon: 'ti-home' },
          {
            label: 'Participants',
            value: summary?.participants ?? 0,
            icon: 'ti-users',
          },
          {
            label: 'Adults',
            value: summary?.adults ?? 0,
            icon: 'ti-user',
          },
          {
            label: 'Children',
            value: summary?.children ?? 0,
            icon: 'ti-baby-carriage',
          },
        ]
      : [
          {
            label: 'Friends',
            value: summary?.friends ?? 0,
            icon: 'ti-friends',
          },
          {
            label: 'Participants',
            value: summary?.participants ?? 0,
            icon: 'ti-users',
          },
        ];

  return (
    <div className="mb-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tiles.map((tile) => (
          <div key={tile.label} className="card flex items-center gap-3 p-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-tint text-xl text-primary">
              <i className={`ti ${tile.icon}`} />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-ink-3">{tile.label}</p>
              <p className="text-xl font-bold leading-tight text-ink">
                {loading ? '—' : tile.value}
              </p>
            </div>
          </div>
        ))}
      </div>

      {tripType === 'FAMILY' && summary?.adult_age_threshold != null && (
        <p className="mt-2 text-xs text-ink-3">
          Adults are classified as {summary.adult_age_threshold} years and above.
        </p>
      )}
    </div>
  );
}
