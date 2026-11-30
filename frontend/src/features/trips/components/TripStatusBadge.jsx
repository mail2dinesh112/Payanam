import { calculateTripStatus, TRIP_STATUS_STYLES } from '../utils/tripStatus';

export default function TripStatusBadge({ trip, status, className = '' }) {
  const value = status ?? calculateTripStatus(trip?.start_date, trip?.end_date);

  return (
    <span
      className={`inline-flex items-center gap-1.5 ${TRIP_STATUS_STYLES[value] ?? TRIP_STATUS_STYLES.Unknown} ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {value}
    </span>
  );
}
