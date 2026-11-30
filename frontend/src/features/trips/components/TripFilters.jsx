const CHIPS = [
  { key: 'all', label: 'All' },
  { key: 'FAMILY', label: 'Family' },
  { key: 'FRIENDS', label: 'Friends' },
  { key: 'Ongoing', label: 'Ongoing' },
  { key: 'Upcoming', label: 'Upcoming' },
  { key: 'Planning', label: 'Planning' },
  { key: 'Completed', label: 'Completed' },
  { key: 'history', label: 'History' },
];

function activeChip(filters) {
  if (filters.include_archived) return 'history';
  if (filters.status) return filters.status;
  if (filters.trip_type) return filters.trip_type;
  return 'all';
}

export default function TripFilters({ filters, setFilter, clearFilters }) {
  const selected = activeChip(filters);

  const select = (key) => {
    clearFilters();

    if (key === 'all') return;

    if (key === 'history') {
      setFilter('include_archived', true);
      return;
    }

    if (key === 'FAMILY' || key === 'FRIENDS') {
      setFilter('trip_type', key);
      return;
    }

    setFilter('status', key);
  };

  return (
    <div className="chips">
      {CHIPS.map((chip) => (
        <button
          key={chip.key}
          type="button"
          className={`chip ${selected === chip.key ? 'on' : ''}`}
          onClick={() => select(chip.key)}
        >
          {chip.label}
        </button>
      ))}
    </div>
  );
}
