const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

export function toDate(value) {
  if (!value) return null;

  if (DATE_ONLY.test(value)) {
    return new Date(`${value}T00:00:00`);
  }

  const parsed = new Date(value);

  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatDate(
  value,
  options = { day: '2-digit', month: 'short', year: 'numeric' },
) {
  const parsed = toDate(value);

  if (!parsed) return '—';

  return new Intl.DateTimeFormat('en-IN', options).format(parsed);
}
