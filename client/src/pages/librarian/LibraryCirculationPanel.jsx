import { useEffect, useState } from 'react';
import { BookPlus, Check, X, RotateCcw, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, getErrorMessage } from '../../utils/formatters';

export default function LibraryCirculationPanel({ defaultTab = 'requests' }) {
  const [tab, setTab] = useState(defaultTab);
  const [requests, setRequests] = useState([]);
  const [records, setRecords] = useState([]);
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [issueForm, setIssueForm] = useState({
    userId: '',
    bookId: '',
    days: 14,
  });

  useEffect(() => {
    setTab(defaultTab);
  }, [defaultTab]);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [reqRes, recRes, bookRes, memRes] = await Promise.all([
        api.get('/borrow/requests'),
        api.get('/borrow/records'),
        api.get('/books?availability=library&limit=50'),
        api.get('/users?role=customer&limit=50'),
      ]);
      setRequests(reqRes.data.requests || []);
      setRecords(recRes.data.records || []);
      const availBooks = bookRes.data.books || [];
      const custs = memRes.data.users || [];
      setBooks(availBooks);
      setMembers(custs);
      setIssueForm((prev) => ({
        ...prev,
        userId: prev.userId || custs[0]?._id || '',
        bookId: prev.bookId || availBooks[0]?._id || '',
      }));
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleApprove = async (id) => {
    try {
      await api.put(`/borrow/requests/${id}/approve`);
      toast.success('Borrow request approved & book issued');
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleReject = async (id) => {
    const reason = window.prompt('Reason for declining (optional):') || 'Declined by library desk';
    try {
      await api.put(`/borrow/requests/${id}/reject`, { reason });
      toast.success('Borrow request rejected');
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDirectIssue = async (e) => {
    e.preventDefault();
    try {
      await api.post('/borrow/issue', issueForm);
      toast.success('Book issued to member');
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleReturn = async (id, condition = 'good') => {
    try {
      const { data } = await api.put(`/borrow/${id}/return`, { conditionOnReturn: condition });
      toast.success(
        data.fine
          ? `Book returned. Overdue fine created: ₹${data.fine.amount}`
          : 'Book returned to library shelf'
      );
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleOverdueSync = async () => {
    try {
      const { data } = await api.post('/borrow/overdue-sync');
      toast.success(`Overdue scan complete (${data.updated} updated)`);
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner label="Loading library circulation..." />;

  const activeBorrows = records.filter((r) => ['borrowed', 'overdue'].includes(r.status));
  const overdueBorrows = records.filter((r) => r.status === 'overdue');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-3xl font-bold text-navy">Library Circulation &amp; Lending</h2>
          <p className="text-xs text-slate">
            Issue physical library copies, approve member requests, accept returns, and track overdue titles
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={handleOverdueSync} className="btn-outline text-xs">
            <RefreshCw className="h-3.5 w-3.5" /> Sync Overdue &amp; Fines
          </button>
        </div>
      </div>

      {/* Direct Issue Desk */}
      <form onSubmit={handleDirectIssue} className="card-surface grid gap-3 p-5 sm:grid-cols-4">
        <div>
          <label className="mb-1 block text-xs font-semibold text-navy">Member</label>
          <select
            required
            value={issueForm.userId}
            onChange={(e) => setIssueForm({ ...issueForm, userId: e.target.value })}
            className="input-field"
          >
            {members.map((m) => (
              <option key={m._id} value={m._id}>
                {m.name} ({m.libraryCardNumber})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-navy">Available Library Book</label>
          <select
            required
            value={issueForm.bookId}
            onChange={(e) => setIssueForm({ ...issueForm, bookId: e.target.value })}
            className="input-field"
          >
            {books.map((b) => (
              <option key={b._id} value={b._id}>
                {b.title} ({b.libraryAvailableCopies} avail)
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-navy">Loan Days</label>
          <input
            type="number"
            min="1"
            max="30"
            value={issueForm.days}
            onChange={(e) => setIssueForm({ ...issueForm, days: Number(e.target.value) })}
            className="input-field"
          />
        </div>
        <div className="flex items-end">
          <button type="submit" className="btn-primary w-full">
            <BookPlus className="h-4 w-4" /> Direct Issue
          </button>
        </div>
      </form>

      {/* Sub Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'requests', label: `Borrow Requests (${requests.filter((r) => r.status === 'pending').length} pending)` },
          { id: 'active', label: `Active & Returns (${activeBorrows.length})` },
          { id: 'overdue', label: `Overdue (${overdueBorrows.length})` },
          { id: 'all', label: `All Records (${records.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
              tab === t.id
                ? 'bg-navy text-ivory'
                : 'border border-beige bg-white text-navy hover:bg-cream'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'requests' ? (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-beige bg-cream/60 text-xs uppercase text-slate">
              <tr>
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Book</th>
                <th className="px-4 py-3">Days</th>
                <th className="px-4 py-3">Requested</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige">
              {requests.map((req) => (
                <tr key={req._id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-navy">{req.user?.name}</p>
                    <p className="font-mono text-xs text-slate">{req.user?.libraryCardNumber}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-navy">{req.book?.title}</p>
                    <p className="text-xs text-slate">
                      Available copies: {req.book?.libraryAvailableCopies}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs">{req.requestedDays}d</td>
                  <td className="px-4 py-3 text-xs text-slate">{formatDate(req.createdAt)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={req.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    {req.status === 'pending' && (
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleApprove(req._id)}
                          className="inline-flex items-center gap-1 rounded bg-sage px-2.5 py-1 text-xs font-medium text-ivory hover:bg-sage/90"
                        >
                          <Check className="h-3.5 w-3.5" /> Approve &amp; Issue
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReject(req._id)}
                          className="inline-flex items-center gap-1 rounded bg-terracotta px-2.5 py-1 text-xs font-medium text-ivory hover:bg-terracotta/90"
                        >
                          <X className="h-3.5 w-3.5" /> Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-beige bg-cream/60 text-xs uppercase text-slate">
              <tr>
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Book</th>
                <th className="px-4 py-3">Issued</th>
                <th className="px-4 py-3">Due Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige">
              {(tab === 'active'
                ? activeBorrows
                : tab === 'overdue'
                ? overdueBorrows
                : records
              ).map((rec) => (
                <tr key={rec._id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-navy">{rec.user?.name}</p>
                    <p className="font-mono text-xs text-slate">{rec.user?.libraryCardNumber}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-navy">{rec.book?.title}</p>
                    <p className="text-xs text-slate">{rec.book?.shelfLocation}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate">{formatDate(rec.issueDate)}</td>
                  <td className="px-4 py-3 text-xs font-semibold text-navy">
                    {formatDate(rec.dueDate)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={rec.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    {rec.status !== 'returned' ? (
                      <button
                        type="button"
                        onClick={() => handleReturn(rec._id, 'good')}
                        className="btn-primary px-3 py-1.5 text-xs"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Accept Return
                      </button>
                    ) : (
                      <span className="text-xs text-slate">
                        Returned {formatDate(rec.returnDate)}
                      </span>
                    )}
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
