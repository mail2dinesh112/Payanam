import { useState } from 'react';

import Button from '../../../components/common/Button';
import Input from '../../../components/common/Input';
import {
  emptyPlaceForm,
  normalizePlaceValues,
  validatePlace,
} from '../validations/placeSchema';

export default function PlaceForm({
  initialValues,
  onSubmit,
  onCancel,
  submitLabel = 'Add place',
  busy = false,
  error,
}) {
  const [values, setValues] = useState({
    ...emptyPlaceForm,
    ...initialValues,
  });
  const [errors, setErrors] = useState({});

  const setValue = (key, value) => {
    setValues((previous) => ({ ...previous, [key]: value }));

    setErrors((previous) => ({ ...previous, [key]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validatePlace(values);

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    await onSubmit(normalizePlaceValues(values));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Input
        label="Place name"
        name="name"
        required
        placeholder="e.g. Fort Aguada"
        value={values.name}
        error={errors.name}
        onChange={(event) => setValue('name', event.target.value)}
      />

      <Input
        label="Location (optional)"
        name="location"
        placeholder="e.g. Goa"
        value={values.location ?? ''}
        error={errors.location}
        onChange={(event) => setValue('location', event.target.value)}
      />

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
        placeholder="A short note about this place"
        value={values.description ?? ''}
        error={errors.description}
        onChange={(event) => setValue('description', event.target.value)}
      />

      {error && (
        <p className="rounded-xl bg-[#FDECEA] px-4 py-3 text-sm text-[#A33B31]">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={busy}>
          {busy ? 'Saving…' : submitLabel}
        </Button>
        <Button variant="secondary" onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
