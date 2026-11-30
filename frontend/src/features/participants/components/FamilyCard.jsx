import { ageLabel, initials } from '../utils/participantDisplay';

export default function FamilyCard({
  family,
  onEditFamily,
  onRemoveFamily,
  onAddMember,
  onEditMember,
  onRemoveMember,
}) {
  const members = family.members ?? [];
  const adults = members.filter((member) => member.is_adult === true).length;
  const children = members.filter((member) => member.is_adult === false).length;

  return (
    <article className="card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-tint text-xl text-primary">
            <i className="ti ti-home" />
          </span>
          <div>
            <h4 className="font-bold text-ink">{family.family.name}</h4>
            <p className="text-xs text-ink-3">
              {members.length} members · {adults} adults · {children} children
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            className="icon-btn h-9 w-9 text-base"
            onClick={() => onEditFamily(family)}
            aria-label="Edit family name"
          >
            <i className="ti ti-pencil" />
          </button>
          <button
            type="button"
            className="icon-btn h-9 w-9 text-base hover:text-[#C0392B]"
            onClick={() => onRemoveFamily(family)}
            aria-label="Remove family from trip"
          >
            <i className="ti ti-trash" />
          </button>
        </div>
      </div>

      <ul className="mt-4 space-y-2">
        {members.length === 0 && (
          <li className="rounded-xl border border-dashed border-line px-3 py-4 text-center text-xs text-ink-3">
            No members in this trip yet.
          </li>
        )}

        {members.map((member) => (
          <li
            key={member.id}
            className="surface flex flex-wrap items-center justify-between gap-3 rounded-xl px-3 py-2.5"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-tint text-xs font-bold text-primary">
                {initials(member.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">
                  {member.name}
                </p>
                <p className="truncate text-xs text-ink-3">
                  {ageLabel(member)}
                  {member.phone ? ` · ${member.phone}` : ''}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                className="icon-btn h-8 w-8 text-sm"
                onClick={() => onEditMember(family, member)}
                aria-label={`Edit ${member.name}`}
              >
                <i className="ti ti-pencil" />
              </button>
              <button
                type="button"
                className="icon-btn h-8 w-8 text-sm hover:text-[#C0392B]"
                onClick={() => onRemoveMember(family, member)}
                aria-label={`Remove ${member.name} from trip`}
              >
                <i className="ti ti-user-minus" />
              </button>
            </div>
          </li>
        ))}
      </ul>

      <button
        type="button"
        className="btn btn-ghost mt-4"
        onClick={() => onAddMember(family)}
      >
        <i className="ti ti-user-plus" /> Add member
      </button>
    </article>
  );
}
