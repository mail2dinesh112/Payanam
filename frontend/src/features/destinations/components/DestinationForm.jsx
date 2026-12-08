import { useState } from 'react';

import Button from '../../../components/common/Button';
import Input from '../../../components/common/Input';
import {
  emptyDestinationForm,
  normalizeDestinationValues,
  validateDestination,
} from '../validations/destinationSchema';

export default function DestinationForm({
  initialValues = emptyDestinationForm,
  onSubmit,
  onCancel,
  submitLabel = 'Add destination',
  loading = false,
}) {
  const [values, setValues] = useState({
    ...emptyDestinationForm,
    ...initialValues,
  });
  const [errors, setErrors] = useState({});

  const setValue = (key, value) => {
    setValues((previous) => ({ ...previous, [key]: value }));

    setErrors((previous) => ({ ...previous, [key]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validateDestination(values);

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    await onSubmit(normalizeDestinationValues(values));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl bg-surface-2 p-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Destination name"
          name="name"
          required
          placeholder="e.g. Panaji"
          value={values.name}
          error={errors.name}
          onChange={(event) => setValue('name', event.target.value)}
        />

        <Input
          label="Location (optional)"
          name="location"
          placeholder="e.g. North Goa"
          value={values.location ?? ''}
          error={errors.location}
          onChange={(event) => setValue('location', event.target.value)}
        />
      </div>

      <Input
        label="Google Maps link (optional)"
        name="maps_link"
        type="url"
        placeholder="https://maps.google.com/…"
        value={values.maps_link ?? ''}
        error={errors.maps_link}
        onChange={(event) => setValue('maps_link', event.target.value)}
      />

      <Input
        label="Description (optional)"
        name="description"
        placeholder="A short note about this stop"
        value={values.description ?? ''}
        error={errors.description}
        onChange={(event) => setValue('description', event.target.value)}
      />

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={loading}>
          {loading ? 'Saving…' : submitLabel}
        </Button>
        <Button variant="secondary" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
