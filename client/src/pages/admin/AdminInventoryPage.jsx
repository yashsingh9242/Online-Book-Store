import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatDate, getErrorMessage } from '../../utils/formatters';

export default function AdminInventoryPage() {
  const [books, setBooks] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adjustForm, setAdjustForm] = useState({
    bookId: '',
    inventoryType: 'store',
    delta: 5,
    note: '',
  });

  const load = async () => {
    setLoading(true);
    try {
      const [bookRes, txRes] = await Promise.all([
        api.get('/books?limit=50'),
        api.get('/admin/inventory/transactions'),
      ]);
      const list = bookRes.data.books || [];
      setBooks(list);
      setTransactions(txRes.data.transactions || []);
      if (list.length > 0 && !adjustForm.bookId) {
        setAdjustForm((f) => ({ ...f, bookId: list[0]._id }));
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdjust = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/inventory/adjust', adjustForm);
      toast.success('Inventory updated');
      setAdjustForm((f) => ({ ...f, note: '' }));
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-3xl font-bold text-navy">Dual Inventory Control</h2>
        <p className="text-xs text-slate">
          Strictly separated online bookstore stock vs physical lending library copies
        </p>
      </div>

      {/* Adjustment Form */}
      <form onSubmit={handleAdjust} className="card-surface grid gap-4 p-5 sm:grid-cols-5">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-navy">Book</label>
          <select
            value={adjustForm.bookId}
            onChange={(e) => setAdjustForm({ ...adjustForm, bookId: e.target.value })}
            className="input-field"
          >
            {books.map((b) => (
              <option key={b._id} value={b._id}>
                {b.title} (Store: {b.storeStock} | Lib: {b.libraryAvailableCopies}/{b.libraryTotalCopies})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-navy">Pool</label>
          <select
            value={adjustForm.inventoryType}
            onChange={(e) => setAdjustForm({ ...adjustForm, inventoryType: e.target.value })}
            className="input-field"
          >
            <option value="store">Online Store Stock</option>
            <option value="library">Physical Library Copies</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-navy">Change (+/-)</label>
          <input
            type="number"
            required
            value={adjustForm.delta}
            onChange={(e) => setAdjustForm({ ...adjustForm, delta: Number(e.target.value) })}
            className="input-field"
          />
        </div>
        <div className="flex items-end">
          <button type="submit" className="btn-primary w-full">
            Apply Stock Change
          </button>
        </div>
      </form>

      {/* Current Inventory Table */}
      <div className="card-surface overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-beige bg-cream/60 text-xs uppercase text-slate">
            <tr>
              <th className="px-4 py-3">Book Title</th>
              <th className="px-4 py-3">Online Store Stock</th>
              <th className="px-4 py-3">Library Total</th>
              <th className="px-4 py-3">Library Available</th>
              <th className="px-4 py-3">Library Borrowed</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-beige">
            {books.map((b) => (
              <tr key={b._id}>
                <td className="px-4 py-3 font-medium text-navy">{b.title}</td>
                <td className="px-4 py-3 font-semibold">{b.storeStock}</td>
                <td className="px-4 py-3">{b.libraryTotalCopies}</td>
                <td className="px-4 py-3 font-semibold text-sage">{b.libraryAvailableCopies}</td>
                <td className="px-4 py-3 font-semibold text-amberwarm">{b.libraryBorrowedCopies}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Audit Ledger */}
      <div className="card-surface overflow-x-auto">
        <div className="border-b border-beige px-5 py-3">
          <h3 className="font-serif text-xl font-bold text-navy">Inventory Transaction Audit</h3>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-beige bg-cream/40 uppercase text-slate">
            <tr>
              <th className="px-4 py-2.5">Date</th>
              <th className="px-4 py-2.5">Book</th>
              <th className="px-4 py-2.5">Pool</th>
              <th className="px-4 py-2.5">Action</th>
              <th className="px-4 py-2.5">Change</th>
              <th className="px-4 py-2.5">Prev → New</th>
              <th className="px-4 py-2.5">Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-beige">
            {transactions.map((tx) => (
              <tr key={tx._id}>
                <td className="px-4 py-2.5 text-slate">{formatDate(tx.createdAt)}</td>
                <td className="px-4 py-2.5 font-medium text-navy">{tx.book?.title}</td>
                <td className="px-4 py-2.5 uppercase font-semibold">{tx.inventoryType}</td>
                <td className="px-4 py-2.5 capitalize">{tx.action}</td>
                <td className="px-4 py-2.5 font-bold">
                  {tx.quantityChange > 0 ? `+${tx.quantityChange}` : tx.quantityChange}
                </td>
                <td className="px-4 py-2.5">
                  {tx.previousValue} → {tx.newValue}
                </td>
                <td className="px-4 py-2.5 text-slate">{tx.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
