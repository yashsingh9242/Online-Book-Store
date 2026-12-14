import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, getErrorMessage } from '../../utils/formatters';

export default function BorrowingHistoryPage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/borrow/history')
      .then((res) => setRecords(res.data.records || []))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner fullScreen label="Loading borrowing history..." />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-beige pb-5">
        <p className="section-kicker">Library Archive</p>
        <h1 className="mt-1 font-serif text-4xl font-bold text-navy">Borrowing History</h1>
      </div>

      <div className="mt-8">
        {records.length === 0 ? (
          <EmptyState
            icon={Clock}
            title="No Borrowing History"
            description="Every physical library title you borrow will be logged here."
            actionLabel="Explore Library Catalog"
            actionTo="/books?availability=library"
          />
        ) : (
          <div className="card-surface overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-beige bg-cream/60 text-xs uppercase text-slate">
                <tr>
                  <th className="px-5 py-3">Book Title</th>
                  <th className="px-5 py-3">ISBN</th>
                  <th className="px-5 py-3">Issued On</th>
                  <th className="px-5 py-3">Due Date</th>
                  <th className="px-5 py-3">Returned On</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige">
                {records.map((rec) => (
                  <tr key={rec._id}>
                    <td className="px-5 py-3.5 font-medium text-navy">
                      <Link to={`/books/${rec.book?._id}`} className="hover:text-terracotta">
                        {rec.book?.title}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate">{rec.book?.isbn}</td>
                    <td className="px-5 py-3.5 text-xs text-slate">{formatDate(rec.issueDate)}</td>
                    <td className="px-5 py-3.5 text-xs text-slate">{formatDate(rec.dueDate)}</td>
                    <td className="px-5 py-3.5 text-xs text-slate">
                      {rec.returnDate ? formatDate(rec.returnDate) : '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={rec.status} />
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
