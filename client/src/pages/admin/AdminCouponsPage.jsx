import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatDate, getErrorMessage } from '../../utils/formatters';

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState({
    code: '',
    description: '',
    discountType: 'percentage',
    discountValue: 10,
    minOrderAmount: 500,
    maxDiscountAmount: 250,
    expiresAt: '2027-12-31',
  });

  const load = () => {
    api.get('/coupons').then((res) => setCoupons(res.data.coupons || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/coupons', form);
      toast.success('Coupon created');
      setForm({ ...form, code: '', description: '' });
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/coupons/${id}`);
    toast.success('Coupon deleted');
    load();
  };

  return (
    <div className="space-y-6">
      <h2 className="font-serif text-3xl font-bold text-navy">Coupons Management</h2>

      <form onSubmit={handleCreate} className="card-surface grid gap-4 p-5 sm:grid-cols-3">
        <input
          type="text"
          required
          placeholder="Code (e.g. AUTUMN20)"
          value={form.code}
          onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
          className="input-field uppercase"
        />
        <select
          value={form.discountType}
          onChange={(e) => setForm({ ...form, discountType: e.target.value })}
          className="input-field"
        >
          <option value="percentage">Percentage (%)</option>
          <option value="fixed">Fixed Amount (₹)</option>
        </select>
        <input
          type="number"
          required
          min="1"
          placeholder="Value"
          value={form.discountValue}
          onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })}
          className="input-field"
        />
        <input
          type="number"
          min="0"
          placeholder="Min Order Amount"
          value={form.minOrderAmount}
          onChange={(e) => setForm({ ...form, minOrderAmount: Number(e.target.value) })}
          className="input-field"
        />
        <input
          type="date"
          required
          value={form.expiresAt}
          onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
          className="input-field"
        />
        <input
          type="text"
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="input-field"
        />
        <button type="submit" className="btn-primary sm:col-span-3 w-fit">
          <Plus className="h-4 w-4" /> Create Coupon
        </button>
      </form>

      <div className="card-surface overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-beige bg-cream/60 text-xs uppercase text-slate">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Discount</th>
              <th className="px-4 py-3">Min Order</th>
              <th className="px-4 py-3">Used</th>
              <th className="px-4 py-3">Expires</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-beige">
            {coupons.map((c) => (
              <tr key={c._id}>
                <td className="px-4 py-3 font-mono font-bold text-navy">{c.code}</td>
                <td className="px-4 py-3">
                  {c.discountType === 'percentage' ? `${c.discountValue}%` : `₹${c.discountValue}`}
                </td>
                <td className="px-4 py-3">₹{c.minOrderAmount}</td>
                <td className="px-4 py-3 text-xs">
                  {c.usedCount} / {c.usageLimit}
                </td>
                <td className="px-4 py-3 text-xs text-slate">{formatDate(c.expiresAt)}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleDelete(c._id)}
                    className="rounded p-1.5 text-terracotta hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
