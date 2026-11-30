export const tripSchema = {
  name: { required: true, maxLength: 200 },
  trip_type: { required: true, allowed: ['FAMILY', 'FRIENDS'] },
  starting_location: { required: true, maxLength: 200 },
  start_date: { required: true },
  end_date: { required: true },
  estimated_budget: { min: 0 },
  description: { maxLength: 2000 },
};

export function validateTrip(values) {
  const errors = {};

  if (!values.name || !values.name.trim()) {
    errors.name = 'Trip name is required';
  } else if (values.name.trim().length > tripSchema.name.maxLength) {
    errors.name = `Trip name must be ${tripSchema.name.maxLength} characters or less`;
  }

  if (!tripSchema.trip_type.allowed.includes(values.trip_type)) {
    errors.trip_type = 'Select Family or Friends';
  }

  if (!values.starting_location || !values.starting_location.trim()) {
    errors.starting_location = 'Starting location is required';
  }

  if (!values.start_date) {
    errors.start_date = 'Start date is required';
  }

  if (!values.end_date) {
    errors.end_date = 'End date is required';
  }

  if (
    values.start_date &&
    values.end_date &&
    values.end_date < values.start_date
  ) {
    errors.end_date = 'End date must be on or after the start date';
  }

  if (
    values.estimated_budget !== '' &&
    values.estimated_budget !== null &&
    values.estimated_budget !== undefined &&
    Number(values.estimated_budget) < 0
  ) {
    errors.estimated_budget = 'Budget cannot be negative';
  }

  if (values.description && values.description.length > 2000) {
    errors.description = 'Description must be 2000 characters or less';
  }

  return errors;
}

export function normalizeTripValues(values) {
  return {
    name: (values.name || '').trim(),
    trip_type: values.trip_type,
    starting_location: (values.starting_location || '').trim(),
    start_date: values.start_date,
    end_date: values.end_date,
    estimated_budget:
      values.estimated_budget === '' ||
      values.estimated_budget === null ||
      values.estimated_budget === undefined
        ? null
        : Number(values.estimated_budget),
    description: (values.description || '').trim() || null,
  };
}

export const emptyTripForm = {
  name: '',
  trip_type: 'FAMILY',
  starting_location: '',
  start_date: '',
  end_date: '',
  estimated_budget: '',
  description: '',
};
