import EmptyState from '../../../components/common/EmptyState';
import { formatCurrency } from '../../../utils/formatCurrency';

export default function FamilyExpenseSummary({ families }) {
  return (
    <section className="card p-5">
      <h2 className="text-lg font-extrabold text-ink">
        Family-wise expenses
      </h2>
      <p className="mb-4 text-sm text-ink-2">
        Direct family expenses plus allocated common-expense shares
      </p>

      {!families || families.length === 0 ? (
        <EmptyState
          title="No families in this trip"
          description="Add families to see their expense responsibilities here."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-ink-3">
                <th className="py-2 pr-3">Family</th>
                <th className="py-2 pr-3 text-right">Direct</th>
                <th className="py-2 pr-3 text-right">Common share</th>
                <th className="py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {families.map((family) => (
                <tr key={family.family_id} className="border-b border-line/70">
                  <td className="py-3 pr-3 font-semibold text-ink">
                    {family.family_name}
                  </td>
                  <td className="py-3 pr-3 text-right text-ink-2">
                    {formatCurrency(family.direct_expenses)}
                  </td>
                  <td className="py-3 pr-3 text-right text-ink-2">
                    {formatCurrency(family.common_expense_share)}
                  </td>
                  <td className="py-3 text-right font-bold text-primary">
                    {formatCurrency(family.total_responsibility)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
