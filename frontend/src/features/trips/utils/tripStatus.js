import { toDate } from '../../../utils/formatDate';

const DAY_IN_MS = 24 * 60 * 60 * 1000;

function stripTime(value) {
  if (!value) return null;

  return new Date(value.getFullYear(), value.getMonth(), value.getDate());
}

export function calculateTripStatus(startDate, endDate, today = new Date()) {
  const start = stripTime(toDate(startDate));
  const end = stripTime(toDate(endDate));
  const current = stripTime(today instanceof Date ? today : toDate(today));

  if (!start || !end || !current) return 'Unknown';

  if (current > end) return 'Completed';

  if (current >= start) return 'Ongoing';

  if (Math.round((start - current) / DAY_IN_MS) <= 7) return 'Upcoming';

  return 'Planning';
}

export const STATUS_PRIORITY = {
  Upcoming: 0,
  Ongoing: 1,
  Planning: 2,
  Completed: 3,
  Unknown: 4,
};

export const TRIP_STATUS_STYLES = {
  Planning: 'st st-plan',
  Upcoming: 'st st-up',
  Ongoing: 'st st-on',
  Completed: 'st st-done',
  Unknown: 'st st-plan',
};

export function tripProgress(trip, today = new Date()) {
  const start = stripTime(toDate(trip?.start_date));
  const end = stripTime(toDate(trip?.end_date));
  const current = stripTime(today instanceof Date ? today : toDate(today));

  if (!start || !end || !current) return 0;

  if (current > end) return 100;

  if (current < start) return 10;

  const span = Math.max(1, end - start);
  const elapsed = Math.max(0, current - start);

  return Math.min(100, Math.max(5, Math.round((elapsed / span) * 100)));
}
