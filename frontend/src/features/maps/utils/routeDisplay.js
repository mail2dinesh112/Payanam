export function formatDistance(kilometres) {
  if (kilometres === null || kilometres === undefined) return 'Unavailable';

  return `${Number(kilometres).toFixed(1)} km`;
}

export function formatDuration(minutes) {
  if (minutes === null || minutes === undefined) return 'Unavailable';

  const value = Number(minutes);

  if (value < 60) return `${value} min`;

  const hours = Math.floor(value / 60);
  const remainder = value % 60;

  return remainder ? `${hours}h ${remainder}m` : `${hours}h`;
}
