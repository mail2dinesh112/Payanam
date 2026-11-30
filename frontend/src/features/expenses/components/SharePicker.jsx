import Input from '../../../components/common/Input';

function shareKey(type, id) {
  return `${type}:${id}`;
}

export default function SharePicker({
  splitMethod,
  participants,
  families,
  shares,
  onChange,
  errors,
  participantType = 'MEMBER',
}) {
  const showFamilies = splitMethod === 'EQUAL_FAMILY' || splitMethod === 'CUSTOM';
  const showParticipants =
    splitMethod === 'EQUAL_PERSON' || splitMethod === 'CUSTOM';
  const custom = splitMethod === 'CUSTOM';

  const toggle = (type, id) => {
    const key = shareKey(type, id);
    const exists = shares.some((share) => share.key === key);

    const next = exists
      ? shares.filter((share) => share.key !== key)
      : [
          ...shares,
          {
            key,
            type,
            id,
            amount: custom ? '' : null,
          },
        ];

    onChange(next);
  };

  const setAmount = (key, amount) => {
    onChange(
      shares.map((share) =>
        share.key === key ? { ...share, amount } : share,
      ),
    );
  };

  const renderRow = (type, item, label, sublabel) => {
    const key = shareKey(type, item.id);
    const selected = shares.some((share) => share.key === key);
    const current = shares.find((share) => share.key === key);

    return (
      <label
        key={key}
        className={`surface flex flex-wrap items-center justify-between gap-3 rounded-xl px-3 py-2.5 ${
          selected ? 'border-primary/40 bg-tint/40' : ''
        }`}
      >
        <span className="flex min-w-0 items-center gap-3">
          <input
            type="checkbox"
            className="h-4 w-4 shrink-0 accent-primary"
            checked={selected}
            onChange={() => toggle(type, item.id)}
          />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-ink">
              {label}
            </span>
            {sublabel && (
              <span className="block truncate text-xs text-ink-3">
                {sublabel}
              </span>
            )}
          </span>
        </span>

        {custom && selected && (
          <Input
            label=""
            name={`share-${key}`}
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            value={current?.amount ?? ''}
            error={errors?.[`share_${key}`]}
            onChange={(event) => setAmount(key, event.target.value)}
            className="sm:w-32"
          />
        )}
      </label>
    );
  };

  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-ink">
        Beneficiaries
        {errors?.shares && (
          <span className="ml-2 text-xs font-normal text-[#C0392B]">
            {errors.shares}
          </span>
        )}
      </p>

      <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
        {showFamilies &&
          families.map((family) =>
            renderRow('FAMILY', family, family.name, 'Family'),
          )}

        {showParticipants &&
          participants.map((person) =>
            renderRow(
              participantType,
              person,
              person.name,
              person.familyName ?? 'Participant',
            ),
          )}
      </div>

      {!showFamilies && !showParticipants && (
        <p className="text-xs text-ink-3">Select a splitting method first.</p>
      )}
    </div>
  );
}
