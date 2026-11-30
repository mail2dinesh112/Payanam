import { useState } from 'react';

import Button from '../../../components/common/Button';
import Input from '../../../components/common/Input';
import {
  emptyFamilyForm,
  normalizeParticipant,
  validateFamily,
} from '../validations/participantSchema';
import ParticipantFormFields from './ParticipantFormFields';

export default function FamilyForm({
  onSubmit,
  onCancel,
  busy = false,
  error,
}) {
  const [values, setValues] = useState(() => ({
    name: '',
    members: [{ ...emptyFamilyForm.members[0] }],
  }));
  const [errors, setErrors] = useState({});

  const setFamilyName = (value) => {
    setValues((previous) => ({ ...previous, name: value }));
    setErrors((previous) => ({ ...previous, name: undefined }));
  };

  const setMemberValue = (index, key, value) => {
    setValues((previous) => ({
      ...previous,
      members: previous.members.map((member, memberIndex) =>
        memberIndex === index ? { ...member, [key]: value } : member,
      ),
    }));

    setErrors((previous) => ({
      ...previous,
      [`members.${index}.${key}`]: undefined,
    }));
  };

  const addMemberRow = () => {
    setValues((previous) => ({
      ...previous,
      members: [...previous.members, { ...emptyFamilyForm.members[0] }],
    }));
  };

  const removeMemberRow = (index) => {
    setValues((previous) => ({
      ...previous,
      members: previous.members.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validateFamily(values);

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    await onSubmit({
      name: values.name.trim(),
      members: values.members.map(normalizeParticipant),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <Input
        label="Family name"
        name="familyName"
        required
        placeholder="e.g. Sharma Family"
        value={values.name}
        error={errors.name}
        onChange={(event) => setFamilyName(event.target.value)}
      />

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-ink">Members</h4>
          <Button
            variant="ghost"
            className="px-2 py-1 text-xs"
            onClick={addMemberRow}
            disabled={busy}
          >
            <i className="ti ti-plus" /> Add another
          </Button>
        </div>

        {values.members.map((member, index) => (
          <div key={index} className="surface space-y-3 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wide text-ink-3">
                Member {index + 1}
              </span>
              {values.members.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeMemberRow(index)}
                  className="text-xs font-semibold text-[#C0392B] hover:underline"
                >
                  Remove
                </button>
              )}
            </div>

            <ParticipantFormFields
              values={member}
              errors={errors}
              prefix={`members.${index}.`}
              onChange={(key, value) => setMemberValue(index, key, value)}
            />
          </div>
        ))}

        {errors.members && (
          <p className="text-xs text-[#C0392B]">{errors.members}</p>
        )}
      </div>

      {error && (
        <p className="rounded-xl bg-[#FDECEA] px-4 py-3 text-sm text-[#A33B31]">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={busy}>
          {busy ? 'Saving…' : 'Create family'}
        </Button>
        <Button variant="secondary" onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
