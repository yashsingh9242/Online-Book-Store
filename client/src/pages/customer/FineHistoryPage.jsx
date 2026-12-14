import { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import { formatCurrency, formatDate, getErrorMessage } from '../../utils/formatters';

export default function FineHistoryPage() {
  const [fines, setFines] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/fines/my')
      .then((res) => setFines(res.data.fines || []))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner fullScreen label="Checking fine ledger..." />;

  const totalUnpaid = fines
    .filter((f) => f.status === 'unpaid')
    .reduce((sum, f) => sum + f.amount, 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-beige pb-5">
        <div>
          <p className="section-kicker">Library Account</p>
          <h1 className="mt-1 font-serif text-4xl font-bold text-navy">Fine History</h1>
        </div>
        <div className="rounded-lg border border-beige bg-cream px-4 py-2 text-sm">
          <span className="text-slate">Outstanding Fines: </span>
          <span className={`font-bold ${totalUnpaid > 0 ? 'text-terracotta' : 'text-sage'}`}>
            {formatCurrency(totalUnpaid)}
          </span>
        </div>
      </div>

      {fines.length === 0 ? (
        <EmptyState
          icon={AlertCircle}
          title="No Library Fines"
          description="Your reading room account is in good standing with zero overdue fines."
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-beige bg-cream/60 text-xs uppercase text-slate">
              <tr>
                <th className="px-5 py-3">Book</th>
                <th className="px-5 py-3">Due Date</th>
                <th className="px-5 py-3">Overdue Days</th>
                <th className="px-5 py-3">Rate / Day</th>
                <th className="px-5 py-3">Total Fine</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige">
              {fines.map((fine) => (
                <tr key={fine._id}>
                  <td className="px-5 py-3.5 font-medium text-navy">{fine.book?.title}</td>
                  <td className="px-5 py-3.5 text-xs text-slate">
                    {formatDate(fine.borrowRecord?.dueDate)}
                  </td>
                  <td className="px-5 py-3.5 text-xs">{fine.overdueDays} days</td>
                  <td className="px-5 py-3.5 text-xs">{formatCurrency(fine.ratePerDay)}</td>
                  <td className="px-5 py-3.5 font-bold text-navy">
                    {formatCurrency(fine.amount)}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={fine.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
