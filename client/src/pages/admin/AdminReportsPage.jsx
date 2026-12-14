import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatCurrency, getErrorMessage } from '../../utils/formatters';

export default function AdminReportsPage() {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/reports/summary')
      .then((res) => setReports(res.data.reports))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Generating live reports..." />;
  if (!reports) return null;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-3xl font-bold text-navy">Reports &amp; Insights</h2>
        <p className="text-xs text-slate">Real-time bookstore &amp; lending library metrics from MongoDB</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="card-surface p-5">
          <h3 className="font-serif text-xl font-bold text-navy">Orders by Status</h3>
          <div className="mt-3 space-y-2 text-sm">
            {reports.ordersByStatus.map((row) => (
              <div key={row._id} className="flex justify-between">
                <span className="capitalize text-slate">{row._id} ({row.count})</span>
                <span className="font-semibold text-navy">{formatCurrency(row.amount)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card-surface p-5">
          <h3 className="font-serif text-xl font-bold text-navy">Revenue by Gateway</h3>
          <div className="mt-3 space-y-2 text-sm">
            {reports.revenueByPaymentMethod.map((row) => (
              <div key={row._id} className="flex justify-between">
                <span className="uppercase text-slate">{row._id} ({row.count})</span>
                <span className="font-semibold text-navy">{formatCurrency(row.amount)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card-surface p-5">
          <h3 className="font-serif text-xl font-bold text-navy">Fines Summary</h3>
          <div className="mt-3 space-y-2 text-sm">
            {reports.fineSummary.map((row) => (
              <div key={row._id} className="flex justify-between">
                <span className="capitalize text-slate">{row._id} ({row.count})</span>
                <span className="font-semibold text-navy">{formatCurrency(row.totalAmount)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-5">
          <h3 className="mb-3 font-serif text-xl font-bold text-navy">Top Selling Books</h3>
          <table className="w-full text-left text-xs">
            <thead className="border-b border-beige text-slate uppercase">
              <tr>
                <th className="py-2">Title</th>
                <th className="py-2">Sold</th>
                <th className="py-2">Store Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige">
              {reports.topSellingBooks.map((b) => (
                <tr key={b._id}>
                  <td className="py-2 font-medium text-navy">{b.title}</td>
                  <td className="py-2 font-semibold">{b.salesCount}</td>
                  <td className="py-2">{b.storeStock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card-surface p-5">
          <h3 className="mb-3 font-serif text-xl font-bold text-navy">Most Borrowed Library Books</h3>
          <table className="w-full text-left text-xs">
            <thead className="border-b border-beige text-slate uppercase">
              <tr>
                <th className="py-2">Title</th>
                <th className="py-2">Borrows</th>
                <th className="py-2">Available / Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige">
              {reports.topBorrowedBooks.map((b) => (
                <tr key={b._id}>
                  <td className="py-2 font-medium text-navy">{b.title}</td>
                  <td className="py-2 font-semibold">{b.borrowCount}</td>
                  <td className="py-2">
                    {b.libraryAvailableCopies} / {b.libraryTotalCopies}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
