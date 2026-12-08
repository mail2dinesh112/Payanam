const GOOGLE_DOMAINS = [
  'google.com',
  'google.co.in',
  'google.co.uk',
  'google.ca',
  'google.com.au',
  'google.de',
  'google.fr',
  'google.co.jp',
  'goo.gl',
];

export const destinationSchema = {
  name: { required: true, maxLength: 200 },
  location: { maxLength: 200 },
  maps_link: { maxLength: 500 },
  description: { maxLength: 2000 },
};

export function isValidMapsLink(value) {
  if (!value || !value.trim()) return true;

  try {
    const parsed = new URL(value.trim());

    if (!['http:', 'https:'].includes(parsed.protocol)) return false;

    const host = parsed.hostname.toLowerCase();

    const isGoogle = GOOGLE_DOMAINS.some(
      (domain) => host === domain || host.endsWith(`.${domain}`),
    );

    if (!isGoogle) return false;

    return (
      parsed.pathname.toLowerCase().includes('/maps') ||
      host.startsWith('maps.') ||
      host === 'goo.gl'
    );
  } catch {
    return false;
  }
}

export function validateDestination(values) {
  const errors = {};

  if (!values.name || !values.name.trim()) {
    errors.name = 'Destination name is required';
  } else if (values.name.trim().length > destinationSchema.name.maxLength) {
    errors.name = 'Destination name is too long';
  }

  if (
    values.location &&
    values.location.trim().length > destinationSchema.location.maxLength
  ) {
    errors.location = 'Location is too long';
  }

  if (!isValidMapsLink(values.maps_link)) {
    errors.maps_link = 'Enter a valid Google Maps link';
  }

  if (values.description && values.description.length > 2000) {
    errors.description = 'Description must be 2000 characters or less';
  }

  return errors;
}

export function normalizeDestinationValues(values) {
  return {
    name: (values.name || '').trim(),
    location: (values.location || '').trim() || null,
    maps_link: (values.maps_link || '').trim() || null,
    description: (values.description || '').trim() || null,
  };
}

export const emptyDestinationForm = {
  name: '',
  location: '',
  maps_link: '',
  description: '',
};
