import { useState } from 'react';

import Button from '../../../components/common/Button';
import DatePicker from '../../../components/common/DatePicker';
import Input from '../../../components/common/Input';
import Select from '../../../components/common/Select';
import { TRIP_TYPES } from '../../../utils/constants';
import {
  emptyTripForm,
  normalizeTripValues,
  validateTrip,
} from '../validations/tripSchema';

export default function TripForm({
  initialValues = emptyTripForm,
  onSubmit,
  submitLabel = 'Create trip',
  loading = false,
  apiError,
}) {
  const [values, setValues] = useState({
    ...emptyTripForm,
    ...initialValues,
  });
  const [errors, setErrors] = useState({});

  const setValue = (key, value) => {
    setValues((previous) => ({ ...previous, [key]: value }));

    setErrors((previous) => ({ ...previous, [key]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validateTrip(values);

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    await onSubmit(normalizeTripValues(values));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <Input
        label="Trip name"
        name="name"
        required
        placeholder="e.g. Summer in Goa"
        value={values.name}
        error={errors.name}
        onChange={(event) => setValue('name', event.target.value)}
      />

      <Select
        label="Trip type"
        name="trip_type"
        required
        options={TRIP_TYPES}
        value={values.trip_type}
        error={errors.trip_type}
        onChange={(event) => setValue('trip_type', event.target.value)}
      />

      <Input
        label="Starting location"
        name="starting_location"
        required
        placeholder="e.g. Chennai"
        value={values.starting_location}
        error={errors.starting_location}
        onChange={(event) =>
          setValue('starting_location', event.target.value)
        }
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <DatePicker
          label="Start date"
          name="start_date"
          required
          value={values.start_date}
          error={errors.start_date}
          onChange={(event) => setValue('start_date', event.target.value)}
        />

        <DatePicker
          label="End date"
          name="end_date"
          required
          value={values.end_date}
          error={errors.end_date}
          onChange={(event) => setValue('end_date', event.target.value)}
        />
      </div>

      <Input
        label="Estimated budget (optional)"
        name="estimated_budget"
        type="number"
        min="0"
        step="0.01"
        placeholder="0.00"
        value={values.estimated_budget ?? ''}
        error={errors.estimated_budget}
        onChange={(event) =>
          setValue('estimated_budget', event.target.value)
        }
      />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="description" className="text-sm font-semibold text-ink">
          Description (optional)
        </label>
        <textarea
          id="description"
          rows={3}
          maxLength={2000}
          placeholder="Anything worth remembering…"
          value={values.description ?? ''}
          onChange={(event) => setValue('description', event.target.value)}
          className="field resize-none"
        />
        {errors.description && (
          <p className="text-xs text-[#C0392B]">{errors.description}</p>
        )}
      </div>

      {apiError && (
        <p className="rounded-xl bg-[#FDECEA] px-4 py-3 text-sm text-[#C0392B]">
          {apiError}
        </p>
      )}

      <div className="flex flex-wrap gap-3 pt-2">
        <Button type="submit" disabled={loading}>
          {loading ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
