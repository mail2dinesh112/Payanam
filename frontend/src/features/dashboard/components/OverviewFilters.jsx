import Select from '../../../components/common/Select';

export default function OverviewFilters({
  trips,
  families,
  tripId,
  familyId,
  onTripChange,
  onFamilyChange,
}) {
  const tripOptions = trips.map((trip) => ({
    value: trip.id,
    label: trip.name,
  }));

  const familyOptions = families.map((family) => ({
    value: family.id,
    label: family.name,
  }));

  return (
    <div className="mb-6 flex flex-wrap gap-3">
      <div className="w-full sm:w-64">
        <Select
          label="Trip"
          name="overviewTrip"
          placeholder="All trips"
          options={tripOptions}
          value={tripId ?? ''}
          onChange={(event) => onTripChange(event.target.value)}
        />
      </div>

      {tripId && (
        <div className="w-full sm:w-64">
          <Select
            label="Family"
            name="overviewFamily"
            placeholder="All families"
            options={familyOptions}
            value={familyId ?? ''}
            onChange={(event) => onFamilyChange(event.target.value)}
          />
        </div>
      )}
    </div>
  );
}
