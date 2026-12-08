import { isValidMapsLink } from '../../destinations/validations/destinationSchema';

export function validatePlace(values) {
  const errors = {};

  if (!values.name || !values.name.trim()) {
    errors.name = 'Sightseeing place name is required';
  } else if (values.name.trim().length > 200) {
    errors.name = 'Place name is too long';
  }

  if (values.location && values.location.trim().length > 200) {
    errors.location = 'Location is too long';
  }

  if (!isValidMapsLink(values.maps_link)) {
    errors.maps_link = 'Enter a valid Google Maps link';
  }

  if (values.description && values.description.length > 2000) {
    errors.description = 'Description is too long';
  }

  return errors;
}

export function normalizePlaceValues(values) {
  return {
    name: (values.name || '').trim(),
    location: (values.location || '').trim() || null,
    maps_link: (values.maps_link || '').trim() || null,
    description: (values.description || '').trim() || null,
  };
}

export const emptyPlaceForm = {
  name: '',
  location: '',
  maps_link: '',
  description: '',
};
