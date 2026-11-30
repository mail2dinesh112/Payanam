const PHONE_PATTERN = /^\+?[0-9\s\-()]{7,20}$/;

export function validateName(value, label = 'Name') {
  if (!value || !value.trim()) return `${label} is required`;

  if (value.trim().length > 200) return `${label} is too long`;

  return null;
}

export function validateAge(age) {
  if (age === '' || age === null || age === undefined) return null;

  const value = Number(age);

  if (Number.isNaN(value) || value < 0) return 'Age cannot be negative';

  return null;
}

export function validatePhone(phone) {
  if (!phone || !phone.trim()) return null;

  const value = phone.trim();
  const digits = value.replace(/\D/g, '').length;

  if (!PHONE_PATTERN.test(value) || digits < 7) {
    return 'Enter a valid phone number';
  }

  return null;
}

export function validateMember(values) {
  const errors = {};

  const nameError = validateName(values.name, 'Member name');
  const ageError = validateAge(values.age);
  const phoneError = validatePhone(values.phone);

  if (nameError) errors.name = nameError;
  if (ageError) errors.age = ageError;
  if (phoneError) errors.phone = phoneError;

  return errors;
}

export function validateFriend(values) {
  const errors = {};

  const nameError = validateName(values.name, 'Friend name');
  const ageError = validateAge(values.age);
  const phoneError = validatePhone(values.phone);

  if (nameError) errors.name = nameError;
  if (ageError) errors.age = ageError;
  if (phoneError) errors.phone = phoneError;

  return errors;
}

export function validateFamily(values) {
  const errors = {};

  const nameError = validateName(values.name, 'Family name');

  if (nameError) errors.name = nameError;

  if (!values.members || values.members.length === 0) {
    errors.members = 'Add at least one member';
  } else {
    values.members.forEach((member, index) => {
      const memberErrors = validateMember(member);

      Object.entries(memberErrors).forEach(([field, message]) => {
        errors[`members.${index}.${field}`] = message;
      });
    });
  }

  return errors;
}

export function normalizeParticipant(values) {
  return {
    name: (values.name || '').trim(),
    age:
      values.age === '' || values.age === null || values.age === undefined
        ? null
        : Number(values.age),
    phone: (values.phone || '').trim() || null,
  };
}

export const emptyParticipantForm = {
  name: '',
  age: '',
  phone: '',
};

export const emptyFamilyForm = {
  name: '',
  members: [{ ...emptyParticipantForm }],
};
