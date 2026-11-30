import { ageLabel, initials } from '../utils/participantDisplay';

export default function FriendItem({ link, onEdit, onRemove }) {
  const friend = link.friend;

  return (
    <li className="surface flex flex-wrap items-center justify-between gap-3 rounded-xl px-3 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-tint text-xs font-bold text-primary">
          {initials(friend.name)}
        </span>
        <div className="min-w-0">
          <p className="truncate font-semibold text-ink">{friend.name}</p>
          <p className="truncate text-xs text-ink-3">
            {ageLabel(friend)}
            {friend.phone ? ` · ${friend.phone}` : ''}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          className="icon-btn h-9 w-9 text-base"
          onClick={() => onEdit(link)}
          aria-label={`Edit ${friend.name}`}
        >
          <i className="ti ti-pencil" />
        </button>
        <button
          type="button"
          className="icon-btn h-9 w-9 text-base hover:text-[#C0392B]"
          onClick={() => onRemove(link)}
          aria-label={`Remove ${friend.name} from trip`}
        >
          <i className="ti ti-user-minus" />
        </button>
      </div>
    </li>
  );
}
