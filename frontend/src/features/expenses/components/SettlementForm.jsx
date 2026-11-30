import { useState } from 'react';

import Button from '../../../components/common/Button';
import DatePicker from '../../../components/common/DatePicker';
import Input from '../../../components/common/Input';
import Select from '../../../components/common/Select';
import {
  emptySettlementForm,
  validateSettlement,
} from '../validations/expenseSchema';

export default function SettlementForm({
  tripType,
  participants,
  onSubmit,
  onCancel,
  busy = false,
  error,
}) {
  const [values, setValues] = useState(emptySettlementForm());
  const [errors, setErrors] = useState({});

  const setValue = (key, value) => {
    setValues((previous) => ({ ...previous, [key]: value }));

    setErrors((previous) => ({ ...previous, [key]: undefined }));
  };

  const options = participants.map((person) => ({
    value: person.id,
    label: person.familyName
      ? `${person.name} · ${person.familyName}`
      : person.name,
  }));

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validateSettlement(values, participants);

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    await onSubmit({
      from_member_id:
        tripType === 'FAMILY' ? values.from_id || null : null,
      from_friend_id:
        tripType === 'FRIENDS' ? values.from_id || null : null,
      to_member_id: tripType === 'FAMILY' ? values.to_id || null : null,
      to_friend_id: tripType === 'FRIENDS' ? values.to_id || null : null,
      amount: Number(values.amount),
      settlement_date: values.settlement_date,
      notes: values.notes.trim() || null,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Paid by"
          name="from_id"
          required
          placeholder="Select participant"
          options={options}
          value={values.from_id}
          error={errors.from_id}
          onChange={(event) => setValue('from_id', event.target.value)}
        />

        <Select
          label="Received by"
          name="to_id"
          required
          placeholder="Select participant"
          options={options}
          value={values.to_id}
          error={errors.to_id}
          onChange={(event) => setValue('to_id', event.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Amount"
          name="amount"
          type="number"
          min="0"
          step="0.01"
          required
          placeholder="0.00"
          value={values.amount}
          error={errors.amount}
          onChange={(event) => setValue('amount', event.target.value)}
        />

        <DatePicker
          label="Settlement date"
          name="settlement_date"
          required
          value={values.settlement_date}
          error={errors.settlement_date}
          onChange={(event) =>
            setValue('settlement_date', event.target.value)
          }
        />
      </div>

      <Input
        label="Notes (optional)"
        name="notes"
        placeholder="e.g. Settled after dinner"
        value={values.notes}
        onChange={(event) => setValue('notes', event.target.value)}
      />

      {error && (
        <p className="rounded-xl bg-[#FDECEA] px-4 py-3 text-sm text-[#A33B31]">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={busy}>
          {busy ? 'Saving…' : 'Record settlement'}
        </Button>
        <Button variant="secondary" onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
