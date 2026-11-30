export const destinationSchema = {
  name: { required: true, maxLength: 200 },
  location: { required: true, maxLength: 200 },
  description: { maxLength: 2000 },
};

export function validateDestination(values) {
  const errors = {};

  if (!values.name || !values.name.trim()) {
    errors.name = 'Destination name is required';
  } else if (values.name.trim().length > destinationSchema.name.maxLength) {
    errors.name = 'Destination name is too long';
  }

  if (!values.location || !values.location.trim()) {
    errors.location = 'Location is required';
  } else if (
    values.location.trim().length > destinationSchema.location.maxLength
  ) {
    errors.location = 'Location is too long';
  }

  if (values.description && values.description.length > 2000) {
    errors.description = 'Description must be 2000 characters or less';
  }

  return errors;
}

export function normalizeDestinationValues(values) {
  return {
    name: (values.name || '').trim(),
    location: (values.location || '').trim(),
    description: (values.description || '').trim() || null,
  };
}

export const emptyDestinationForm = {
  name: '',
  location: '',
  description: '',
};
