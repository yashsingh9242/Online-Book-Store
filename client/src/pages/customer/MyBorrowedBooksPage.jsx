import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Library, RefreshCw, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, getErrorMessage, resolveAssetUrl } from '../../utils/formatters';

export default function MyBorrowedBooksPage() {
  const [records, setRecords] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [borRes, reqRes] = await Promise.all([
        api.get('/borrow/my'),
        api.get('/borrow/requests/my'),
      ]);
      setRecords(borRes.data.records || []);
      setRequests(reqRes.data.requests || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRenew = async (id) => {
    try {
      const { data } = await api.put(`/borrow/${id}/renew`);
      toast.success(data.message);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleCancelRequest = async (id) => {
    try {
      await api.put(`/borrow/requests/${id}/cancel`);
      toast.success('Borrow request cancelled');
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading your reading desk..." />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-beige pb-5">
        <div>
          <p className="section-kicker">Lending Library</p>
          <h1 className="mt-1 font-serif text-4xl font-bold text-navy">My Borrowed Books</h1>
        </div>
        <div className="flex gap-2">
          <Link to="/borrowing-history" className="btn-outline text-xs">
            Borrowing History
          </Link>
          <Link to="/fines" className="btn-secondary text-xs">
            View Fines
          </Link>
        </div>
      </div>

      {/* Active Borrowed Copies */}
      <section>
        <h2 className="mb-4 font-serif text-2xl font-bold text-navy">
          Currently Checked Out ({records.length})
        </h2>
        {records.length === 0 ? (
          <EmptyState
            icon={Library}
            title="No Active Borrowed Books"
            description="Explore our catalog to request physical library copies for 14-day lending."
            actionLabel="Browse Library Books"
            actionTo="/books?availability=library"
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {records.map((rec) => (
              <div key={rec._id} className="card-surface flex gap-4 p-5">
                <img
                  src={resolveAssetUrl(rec.book?.coverImage)}
                  alt={rec.book?.title}
                  className="h-28 w-20 rounded-sm object-cover shrink-0"
                />
                <div className="flex flex-1 flex-col justify-between min-w-0">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/books/${rec.book?._id}`}
                        className="font-serif text-xl font-semibold text-navy hover:text-terracotta truncate"
                      >
                        {rec.book?.title}
                      </Link>
                      <StatusBadge status={rec.status} />
                    </div>
                    <p className="text-xs text-slate">{rec.book?.author?.name}</p>
                    <p className="mt-2 text-xs text-slate">
                      Issued: {formatDate(rec.issueDate)} ·{' '}
                      <span className="font-semibold text-navy">
                        Due: {formatDate(rec.dueDate)}
                      </span>
                    </p>
                    <p className="text-[11px] text-slate">
                      Renewals used: {rec.renewalCount} / {rec.maxRenewals}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-end">
                    <button
                      type="button"
                      disabled={rec.status === 'overdue' || rec.renewalCount >= rec.maxRenewals}
                      onClick={() => handleRenew(rec._id)}
                      className="btn-outline px-3 py-1.5 text-xs"
                    >
                      <RefreshCw className="h-3.5 w-3.5" /> Renew (+7 Days)
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Pending / Recent Borrow Requests */}
      <section>
        <h2 className="mb-4 font-serif text-2xl font-bold text-navy">
          Borrow Requests ({requests.length})
        </h2>
        {requests.length === 0 ? (
          <p className="text-sm text-slate">You have not submitted any borrow requests yet.</p>
        ) : (
          <div className="card-surface overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-beige bg-cream/60 text-xs uppercase text-slate">
                <tr>
                  <th className="px-5 py-3">Book</th>
                  <th className="px-5 py-3">Requested</th>
                  <th className="px-5 py-3">Duration</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige">
                {requests.map((req) => (
                  <tr key={req._id}>
                    <td className="px-5 py-3.5 font-medium text-navy">
                      <Link to={`/books/${req.book?._id}`} className="hover:text-terracotta">
                        {req.book?.title}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate">{formatDate(req.createdAt)}</td>
                    <td className="px-5 py-3.5 text-xs">{req.requestedDays} days</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={req.status} />
                      {req.rejectionReason && (
                        <p className="mt-1 text-xs text-rose-700">{req.rejectionReason}</p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {req.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => handleCancelRequest(req._id)}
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
      </section>
    </div>
  );
}
