import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import { formatCurrency, formatDate, getErrorMessage } from '../../utils/formatters';

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/payments')
      .then((res) => setPayments(res.data.payments || []))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-bold text-navy">Payments Ledger</h2>
        <p className="text-xs text-slate">Bookstore checkouts and library fine collections</p>
      </div>

      <div className="card-surface overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-beige bg-cream/60 text-xs uppercase text-slate">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Gateway</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Reference</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-beige">
            {payments.map((p) => (
              <tr key={p._id}>
                <td className="px-4 py-3 text-xs text-slate">{formatDate(p.createdAt)}</td>
                <td className="px-4 py-3">
                  <p className="font-medium text-navy">{p.user?.name}</p>
                  <p className="text-xs text-slate">{p.user?.email}</p>
                </td>
                <td className="px-4 py-3 capitalize">{p.paymentType}</td>
                <td className="px-4 py-3 uppercase text-xs font-semibold">{p.gateway}</td>
                <td className="px-4 py-3 font-bold text-navy">{formatCurrency(p.amount)}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={p.status} />
                </td>
                <td className="px-4 py-3 text-xs text-slate">
                  {p.razorpayPaymentId || p.order?.orderNumber || p.notes || '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
