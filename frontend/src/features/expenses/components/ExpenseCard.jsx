import Button from '../../../components/common/Button';
import { formatCurrency } from '../../../utils/formatCurrency';
import {
  CATEGORY_ICONS,
  CATEGORY_LABELS,
  CATEGORY_STYLES,
  SPLIT_LABELS,
  expenseDateLabel,
} from '../utils/expenseDisplay';

export default function ExpenseCard({
  expense,
  participants,
  families,
  onEdit,
  onDelete,
}) {
  const personName = (id) =>
    participants.find((person) => person.id === id)?.name ?? 'Participant';

  const familyName = (id) =>
    families.find((family) => family.id === id)?.name ?? 'Family';

  const payerId =
    expense.paid_by_member_id ?? expense.paid_by_friend_id;

  const ownerLine =
    expense.category === 'INDIVIDUAL'
      ? `Owner: ${personName(
          expense.owner_member_id ?? expense.owner_friend_id,
        )}`
      : expense.category === 'FAMILY'
        ? `Family: ${familyName(expense.owner_family_id)}`
        : `${SPLIT_LABELS[expense.split_method] ?? 'Common split'}`;

  const shareLabels = (expense.shares ?? []).map((share) => {
    const id = share.family_id ?? share.member_id ?? share.friend_id;
    const name =
      share.share_type === 'FAMILY' ? familyName(id) : personName(id);

    return `${name}: ${formatCurrency(share.amount)}`;
  });

  return (
    <article className="card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl text-xl ${CATEGORY_STYLES[expense.category] ?? 'bg-tint text-primary'}`}
          >
            <i className={`ti ${CATEGORY_ICONS[expense.category] ?? 'ti-receipt'}`} />
          </span>
          <div className="min-w-0">
            <h4 className="truncate font-bold text-ink">{expense.name}</h4>
            <p className="text-xs text-ink-3">
              {expenseDateLabel(expense.expense_date)} ·{' '}
              {CATEGORY_LABELS[expense.category] ?? expense.category}
            </p>
          </div>
        </div>

        <span className="text-base font-bold text-ink">
          {formatCurrency(expense.amount)}
        </span>
      </div>

      <div className="mt-3 space-y-1 text-xs text-ink-2">
        <p className="flex items-center gap-1.5">
          <i className="ti ti-credit-card shrink-0 text-primary-2" />
          Paid by {personName(payerId)}
        </p>
        <p className="flex items-center gap-1.5">
          <i className="ti ti-target shrink-0 text-primary-2" />
          {ownerLine}
        </p>

        {expense.category === 'COMMON' && shareLabels.length > 0 && (
          <p className="flex items-start gap-1.5">
            <i className="ti ti-cutlery mt-0.5 shrink-0 text-primary-2" />
            <span className="min-w-0">
              {shareLabels.slice(0, 3).join(' · ')}
              {shareLabels.length > 3 && ` · +${shareLabels.length - 3} more`}
            </span>
          </p>
        )}

        {expense.notes && (
          <p className="pt-1 text-ink-3">{expense.notes}</p>
        )}
      </div>

      <div className="mt-4 flex justify-end gap-2">
        <Button variant="secondary" className="px-3 py-1.5" onClick={onEdit}>
          <i className="ti ti-pencil" /> Edit
        </Button>
        <Button variant="danger" className="px-3 py-1.5" onClick={onDelete}>
          <i className="ti ti-trash" /> Delete
        </Button>
      </div>
    </article>
  );
}
