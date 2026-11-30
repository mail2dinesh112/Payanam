import { useState } from 'react';

import Button from '../../../components/common/Button';
import {
  emptyParticipantForm,
  normalizeParticipant,
  validateFriend,
  validateMember,
} from '../validations/participantSchema';
import ParticipantFormFields from './ParticipantFormFields';

export default function ParticipantForm({
  initialValues = emptyParticipantForm,
  kind = 'member',
  onSubmit,
  onCancel,
  submitLabel = 'Save',
  busy = false,
  error,
}) {
  const [values, setValues] = useState({ ...initialValues });
  const [errors, setErrors] = useState({});

  const setValue = (key, value) => {
    setValues((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors =
      kind === 'friend' ? validateFriend(values) : validateMember(values);

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    await onSubmit(normalizeParticipant(values));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <ParticipantFormFields
        values={values}
        errors={errors}
        onChange={setValue}
      />

      {error && (
        <p className="rounded-xl bg-[#FDECEA] px-4 py-3 text-sm text-[#A33B31]">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3 pt-1">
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
