import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, getErrorMessage } from '../../utils/formatters';

export default function ReservationsPanel() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/reservations');
      setReservations(data.reservations || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/reservations/${id}/status`, { status });
      toast.success(`Reservation updated to ${status}`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-bold text-navy">Reservations Waiting List</h2>
        <p className="text-xs text-slate">Manage member hold queues and pickup notifications</p>
      </div>

      <div className="card-surface overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-beige bg-cream/60 text-xs uppercase text-slate">
            <tr>
              <th className="px-4 py-3">Queue #</th>
              <th className="px-4 py-3">Member</th>
              <th className="px-4 py-3">Book</th>
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Update</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-beige">
            {reservations.map((r) => (
              <tr key={r._id}>
                <td className="px-4 py-3 font-bold text-navy">#{r.queuePosition}</td>
                <td className="px-4 py-3">
                  <p className="font-semibold text-navy">{r.user?.name}</p>
                  <p className="font-mono text-xs text-slate">{r.user?.libraryCardNumber}</p>
                </td>
                <td className="px-4 py-3 font-medium text-navy">{r.book?.title}</td>
                <td className="px-4 py-3 text-xs text-slate">{formatDate(r.createdAt)}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={r.status} />
                </td>
                <td className="px-4 py-3 text-right">
                  <select
                    value={r.status}
                    onChange={(e) => updateStatus(r._id, e.target.value)}
                    className="input-field w-36 py-1 text-xs"
                  >
                    <option value="waiting">Waiting</option>
                    <option value="ready">Ready for Pickup</option>
                    <option value="fulfilled">Fulfilled</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="expired">Expired</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
