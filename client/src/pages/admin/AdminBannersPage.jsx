import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { getErrorMessage } from '../../utils/formatters';

export default function AdminBannersPage() {
  const [banners, setBanners] = useState([]);
  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    badgeText: 'Featured Curation',
    ctaText: 'Browse Catalog',
    ctaLink: '/books',
    placement: 'hero',
  });

  const load = () => {
    api.get('/admin/banners').then((res) => setBanners(res.data.banners || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/banners', form);
      toast.success('Banner added');
      setForm({ ...form, title: '', subtitle: '' });
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const toggleActive = async (b) => {
    await api.put(`/admin/banners/${b._id}`, { isActive: !b.isActive });
    load();
  };

  const handleDelete = async (id) => {
    await api.delete(`/admin/banners/${id}`);
    toast.success('Banner deleted');
    load();
  };

  return (
    <div className="space-y-6">
      <h2 className="font-serif text-3xl font-bold text-navy">Homepage Banners</h2>

      <form onSubmit={handleCreate} className="card-surface grid gap-4 p-5 sm:grid-cols-2">
        <input
          type="text"
          required
          placeholder="Banner Headline"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="input-field"
        />
        <select
          value={form.placement}
          onChange={(e) => setForm({ ...form, placement: e.target.value })}
          className="input-field"
        >
          <option value="hero">Hero Placement</option>
          <option value="offer">Offer Placement</option>
          <option value="promo">Promo Placement</option>
        </select>
        <input
          type="text"
          placeholder="Subtitle"
          value={form.subtitle}
          onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
          className="input-field sm:col-span-2"
        />
        <input
          type="text"
          placeholder="CTA Label"
          value={form.ctaText}
          onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
          className="input-field"
        />
        <input
          type="text"
          placeholder="CTA Link (/books)"
          value={form.ctaLink}
          onChange={(e) => setForm({ ...form, ctaLink: e.target.value })}
          className="input-field"
        />
        <button type="submit" className="btn-primary w-fit">
          <Plus className="h-4 w-4" /> Save Banner
        </button>
      </form>

      <div className="space-y-3">
        {banners.map((b) => (
          <div key={b._id} className="card-surface flex items-center justify-between p-5">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-terracotta">
                {b.placement} · {b.isActive ? 'Active' : 'Hidden'}
              </span>
              <h3 className="font-serif text-xl font-bold text-navy">{b.title}</h3>
              <p className="text-xs text-slate">{b.subtitle}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleActive(b)}
                className="btn-outline px-3 py-1.5 text-xs"
              >
                {b.isActive ? 'Disable' : 'Enable'}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(b._id)}
                className="rounded p-1.5 text-terracotta hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
