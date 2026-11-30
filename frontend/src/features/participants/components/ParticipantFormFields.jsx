import Input from '../../../components/common/Input';

export default function ParticipantFormFields({
  values,
  errors,
  onChange,
  prefix = '',
}) {
  const errorFor = (field) => errors[`${prefix}${field}`];

  return (
    <>
      <Input
        label="Name"
        name={`${prefix}name`}
        required
        placeholder="Full name"
        value={values.name}
        error={errorFor('name')}
        onChange={(event) => onChange('name', event.target.value)}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Age (optional)"
          name={`${prefix}age`}
          type="number"
          min="0"
          placeholder="e.g. 32"
          value={values.age ?? ''}
          error={errorFor('age')}
          onChange={(event) => onChange('age', event.target.value)}
        />

        <Input
          label="Phone (optional)"
          name={`${prefix}phone`}
          type="tel"
          placeholder="+91 98765 43210"
          value={values.phone ?? ''}
          error={errorFor('phone')}
          onChange={(event) => onChange('phone', event.target.value)}
        />
      </div>
    </>
  );
}
