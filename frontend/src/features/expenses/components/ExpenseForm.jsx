import { useState } from 'react';

import Button from '../../../components/common/Button';
import DatePicker from '../../../components/common/DatePicker';
import Input from '../../../components/common/Input';
import Select from '../../../components/common/Select';
import { CATEGORY_LABELS, SPLIT_LABELS } from '../utils/expenseDisplay';
import { emptyExpenseForm, validateExpense } from '../validations/expenseSchema';
import SharePicker from './SharePicker';

const CATEGORY_OPTIONS = Object.entries(CATEGORY_LABELS).map(
  ([value, label]) => ({ value, label }),
);

const SPLIT_OPTIONS = Object.entries(SPLIT_LABELS).map(
  ([value, label]) => ({ value, label }),
);

function beneficiaryFields(type, id) {
  if (type === 'FAMILY') return { family_id: id };
  if (type === 'MEMBER') return { member_id: id };
  return { friend_id: id };
}

function toFormValues(expense) {
  return {
    name: expense?.name ?? '',
    amount: expense?.amount ?? '',
    expense_date: expense?.expense_date ?? new Date().toISOString().slice(0, 10),
    category: expense?.category ?? 'INDIVIDUAL',
    paid_by:
      expense?.paid_by_member_id ?? expense?.paid_by_friend_id ?? '',
    owner_id:
      expense?.owner_member_id ??
      expense?.owner_friend_id ??
      expense?.owner_family_id ??
      '',
    split_method: expense?.split_method ?? 'EQUAL_PERSON',
    shares: (expense?.shares ?? []).map((share) => {
      const id = share.family_id ?? share.member_id ?? share.friend_id;

      return {
        key: `${share.share_type}:${id}`,
        type: share.share_type,
        id,
        amount: share.amount ?? '',
      };
    }),
    notes: expense?.notes ?? '',
  };
}

function toPayload(values, tripType) {
  const isFamilyTrip = tripType === 'FAMILY';

  const payload = {
    name: values.name.trim(),
    amount: Number(values.amount),
    expense_date: values.expense_date,
    category: values.category,
    notes: values.notes.trim() || null,
    [isFamilyTrip ? 'paid_by_member_id' : 'paid_by_friend_id']:
      values.paid_by || null,
  };

  if (values.category === 'INDIVIDUAL') {
    payload[isFamilyTrip ? 'owner_member_id' : 'owner_friend_id'] =
      values.owner_id || null;
  } else if (values.category === 'FAMILY') {
    payload.owner_family_id = values.owner_id || null;
  } else {
    payload.split_method = values.split_method;

    payload.shares = values.shares.map((share) => ({
      share_type: share.type,
      ...beneficiaryFields(share.type, share.id),
      ...(values.split_method === 'CUSTOM'
        ? { amount: Number(share.amount) }
        : {}),
    }));
  }

  return payload;
}

export default function ExpenseForm({
  tripType,
  participants,
  families,
  initialValues,
  onSubmit,
  onCancel,
  busy = false,
  error,
}) {
  const [values, setValues] = useState(() => toFormValues(initialValues));
  const [errors, setErrors] = useState({});

  const setValue = (key, value) => {
    setValues((previous) => ({ ...previous, [key]: value }));

    setErrors((previous) => ({ ...previous, [key]: undefined }));
  };

  const participantOptions = participants.map((person) => ({
    value: person.id,
    label: person.familyName
      ? `${person.name} · ${person.familyName}`
      : person.name,
  }));

  const familyOptions = families.map((family) => ({
    value: family.id,
    label: family.name,
  }));

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validateExpense(values);

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    await onSubmit(toPayload(values, tripType));
  };

  const isCommon = values.category === 'COMMON';

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Input
        label="Expense name"
        name="name"
        required
        placeholder="e.g. Dinner at the beach"
        value={values.name}
        error={errors.name}
        onChange={(event) => setValue('name', event.target.value)}
      />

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
          label="Expense date"
          name="expense_date"
          required
          value={values.expense_date}
          error={errors.expense_date}
          onChange={(event) => setValue('expense_date', event.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Category"
          name="category"
          required
          options={CATEGORY_OPTIONS}
          value={values.category}
          error={errors.category}
          onChange={(event) => {
            setValue('category', event.target.value);
            setValue('owner_id', '');
            setValue('shares', []);
          }}
        />

        <Select
          label="Paid by"
          name="paid_by"
          required
          placeholder="Select participant"
          options={participantOptions}
          value={values.paid_by}
          error={errors.paid_by}
          onChange={(event) => setValue('paid_by', event.target.value)}
        />
      </div>

      {values.category === 'INDIVIDUAL' && (
        <Select
          label="Expense owner"
          name="owner_id"
          required
          placeholder="Select participant"
          options={participantOptions}
          value={values.owner_id}
          error={errors.owner_id}
          onChange={(event) => setValue('owner_id', event.target.value)}
        />
      )}

      {values.category === 'FAMILY' && (
        <Select
          label="Owning family"
          name="owner_id"
          required
          placeholder="Select family"
          options={familyOptions}
          value={values.owner_id}
          error={errors.owner_id}
          onChange={(event) => setValue('owner_id', event.target.value)}
        />
      )}

      {isCommon && (
        <div className="space-y-4">
          <Select
            label="Splitting method"
            name="split_method"
            required
            options={SPLIT_OPTIONS}
            value={values.split_method}
            error={errors.split_method}
            onChange={(event) => {
              setValue('split_method', event.target.value);
              setValue('shares', []);
            }}
          />

          <SharePicker
            splitMethod={values.split_method}
            participantType={tripType === 'FAMILY' ? 'MEMBER' : 'FRIEND'}
            participants={participants}
            families={families}
            shares={values.shares}
            errors={errors}
            onChange={(shares) => setValue('shares', shares)}
          />
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="expense-notes" className="text-sm font-semibold text-ink">
          Notes (optional)
        </label>
        <textarea
          id="expense-notes"
          rows={2}
          maxLength={2000}
          placeholder="Anything worth remembering…"
          value={values.notes}
          onChange={(event) => setValue('notes', event.target.value)}
          className="field resize-none"
        />
      </div>

      {error && (
        <p className="rounded-xl bg-[#FDECEA] px-4 py-3 text-sm text-[#A33B31]">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3 pt-1">
        <Button type="submit" disabled={busy}>
          {busy ? 'Saving…' : initialValues ? 'Save changes' : 'Add expense'}
        </Button>
        <Button variant="secondary" onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
