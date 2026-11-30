import EmptyState from '../../../components/common/EmptyState';
import Loader from '../../../components/common/Loader';
import ExpenseCard from './ExpenseCard';

export default function ExpenseList({
  expenses,
  participants,
  families,
  loading,
  error,
  onEdit,
  onDelete,
  action,
}) {
  if (loading) return <Loader label="Loading expenses…" />;

  if (error || expenses.length === 0) {
    return (
      <EmptyState
        title={error ? "Couldn't load expenses" : 'No expenses yet'}
        description={
          error ||
          'Record your first expense to start tracking who paid and who owes.'
        }
        action={action}
      />
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {expenses.map((expense) => (
        <ExpenseCard
          key={expense.id}
          expense={expense}
          participants={participants}
          families={families}
          onEdit={() => onEdit(expense)}
          onDelete={() => onDelete(expense)}
        />
      ))}
    </div>
  );
}
