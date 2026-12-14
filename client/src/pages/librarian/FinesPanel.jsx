import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import { formatCurrency, formatDate, getErrorMessage } from '../../utils/formatters';

export default function FinesPanel({ allowWaive = true }) {
  const [fines, setFines] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/fines');
      setFines(data.fines || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handlePay = async (id, method = 'cash') => {
    try {
      await api.put(`/fines/${id}/pay`, { paymentMethod: method });
      toast.success('Fine payment recorded');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleWaive = async (id) => {
    try {
      await api.put(`/fines/${id}/waive`, { notes: 'Waived at library desk' });
      toast.success('Fine waived');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-bold text-navy">Library Fines &amp; Collections</h2>
        <p className="text-xs text-slate">Track overdue fees and record counter payments</p>
      </div>

      <div className="card-surface overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-beige bg-cream/60 text-xs uppercase text-slate">
            <tr>
              <th className="px-4 py-3">Member</th>
              <th className="px-4 py-3">Book</th>
              <th className="px-4 py-3">Due Date</th>
              <th className="px-4 py-3">Overdue</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-beige">
            {fines.map((f) => (
              <tr key={f._id}>
                <td className="px-4 py-3">
                  <p className="font-semibold text-navy">{f.user?.name}</p>
                  <p className="font-mono text-xs text-slate">{f.user?.libraryCardNumber}</p>
                </td>
                <td className="px-4 py-3 font-medium text-navy">{f.book?.title}</td>
                <td className="px-4 py-3 text-xs text-slate">
                  {formatDate(f.borrowRecord?.dueDate)}
                </td>
                <td className="px-4 py-3 text-xs">{f.overdueDays} day(s)</td>
                <td className="px-4 py-3 font-bold text-navy">{formatCurrency(f.amount)}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={f.status} />
                </td>
                <td className="px-4 py-3 text-right">
                  {f.status === 'unpaid' && (
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => handlePay(f._id, 'cash')}
                        className="btn-primary px-3 py-1 text-xs"
                      >
                        Record Cash Paid
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePay(f._id, 'upi')}
                        className="btn-secondary px-3 py-1 text-xs"
                      >
                        UPI Paid
                      </button>
                      {allowWaive && (
                        <button
                          type="button"
                          onClick={() => handleWaive(f._id)}
                          className="btn-outline px-3 py-1 text-xs"
                        >
                          Waive
                        </button>
                      )}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
