import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Library, BookOpen, Clock, AlertTriangle, Bookmark, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatCurrency, formatDate, getErrorMessage } from '../../utils/formatters';

export default function LibrarianOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/librarian/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading librarian desk..." />;
  if (!data) return null;

  const { stats, recentRequests, overdueRecords } = data;

  const cards = [
    { label: 'Library Titles', value: stats.totalLibraryTitles, icon: BookOpen },
    {
      label: 'Physical Copies (Avail / Total)',
      value: `${stats.availableCopies} / ${stats.totalCopies}`,
      icon: Library,
    },
    { label: 'Active Borrowings', value: stats.activeBorrows, icon: Clock },
    { label: 'Overdue Books', value: stats.overdueBooks, icon: AlertTriangle },
    { label: 'Pending Requests', value: stats.pendingRequests, icon: Bookmark },
    {
      label: 'Unpaid Fines',
      value: formatCurrency(stats.unpaidFinesAmount),
      icon: Users,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="card-surface flex items-start justify-between p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate">
                  {c.label}
                </p>
                <p className="mt-1.5 font-serif text-3xl font-bold text-navy">{c.value}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-cream text-navy">
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-serif text-xl font-bold text-navy">Pending Borrow Requests</h3>
            <Link to="/librarian/issue" className="text-xs font-semibold text-terracotta hover:underline">
              Process Desk →
            </Link>
          </div>
          {recentRequests.length === 0 ? (
            <p className="text-sm text-slate">No pending requests.</p>
          ) : (
            <div className="divide-y divide-beige text-sm">
              {recentRequests.map((r) => (
                <div key={r._id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-semibold text-navy">{r.book?.title}</p>
                    <p className="text-xs text-slate">
                      {r.user?.name} ({r.user?.libraryCardNumber})
                    </p>
                  </div>
                  <span className="text-xs text-sage font-semibold">
                    {r.book?.libraryAvailableCopies} free
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-serif text-xl font-bold text-navy">Overdue Books Alert</h3>
            <Link to="/librarian/returns" className="text-xs font-semibold text-terracotta hover:underline">
              Accept Returns →
            </Link>
          </div>
          {overdueRecords.length === 0 ? (
            <p className="text-sm text-slate">Zero overdue books at the moment.</p>
          ) : (
            <div className="divide-y divide-beige text-sm">
              {overdueRecords.map((rec) => (
                <div key={rec._id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-semibold text-navy">{rec.book?.title}</p>
                    <p className="text-xs text-slate">
                      {rec.user?.name} · {rec.user?.phone || rec.user?.email}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-terracotta">
                    Due {formatDate(rec.dueDate)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
