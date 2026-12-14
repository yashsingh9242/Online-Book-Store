import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, getErrorMessage } from '../../utils/formatters';

export default function MyReservationsPage() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const { data } = await api.get('/reservations/my');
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

  const handleCancel = async (id) => {
    try {
      await api.put(`/reservations/${id}/cancel`);
      toast.success('Reservation cancelled');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading reservations..." />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-beige pb-5">
        <p className="section-kicker">Waiting List</p>
        <h1 className="mt-1 font-serif text-4xl font-bold text-navy">My Reservations</h1>
      </div>

      <div className="mt-8">
        {reservations.length === 0 ? (
          <EmptyState
            icon={Bookmark}
            title="No Active Reservations"
            description="When all physical library copies of a book are checked out, you can join the waiting list from the book's page."
            actionLabel="Browse Books"
            actionTo="/books"
          />
        ) : (
          <div className="card-surface overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-beige bg-cream/60 text-xs uppercase text-slate">
                <tr>
                  <th className="px-5 py-3">Book Title</th>
                  <th className="px-5 py-3">Queue #</th>
                  <th className="px-5 py-3">Reserved On</th>
                  <th className="px-5 py-3">Hold Expires</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige">
                {reservations.map((resv) => (
                  <tr key={resv._id}>
                    <td className="px-5 py-3.5 font-medium text-navy">
                      <Link to={`/books/${resv.book?._id}`} className="hover:text-terracotta">
                        {resv.book?.title}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-navy">#{resv.queuePosition}</td>
                    <td className="px-5 py-3.5 text-xs text-slate">{formatDate(resv.createdAt)}</td>
                    <td className="px-5 py-3.5 text-xs text-slate">
                      {resv.expiresAt ? formatDate(resv.expiresAt) : '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={resv.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {['waiting', 'ready'].includes(resv.status) && (
                        <button
                          type="button"
                          onClick={() => handleCancel(resv._id)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-terracotta hover:underline"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
