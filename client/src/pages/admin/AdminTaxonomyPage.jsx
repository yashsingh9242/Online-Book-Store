import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getErrorMessage } from '../../utils/formatters';

const CONFIG = {
  categories: {
    endpoint: '/categories',
    listKey: 'categories',
    title: 'Categories Management',
    fields: [
      { key: 'name', label: 'Category Name', required: true },
      { key: 'description', label: 'Description' },
      { key: 'sortOrder', label: 'Sort Order', type: 'number' },
    ],
  },
  authors: {
    endpoint: '/authors',
    listKey: 'authors',
    title: 'Authors Management',
    fields: [
      { key: 'name', label: 'Author Name', required: true },
      { key: 'nationality', label: 'Nationality' },
      { key: 'bio', label: 'Biography' },
    ],
  },
  publishers: {
    endpoint: '/publishers',
    listKey: 'publishers',
    title: 'Publishers Management',
    fields: [
      { key: 'name', label: 'Publisher Name', required: true },
      { key: 'country', label: 'Country' },
      { key: 'contactEmail', label: 'Contact Email' },
      { key: 'description', label: 'Description' },
    ],
  },
};

export default function AdminTaxonomyPage({ mode = 'categories' }) {
  const cfg = CONFIG[mode];
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({});

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(cfg.endpoint);
      setItems(data[cfg.listKey] || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setForm({});
    setEditingId(null);
    load();
  }, [mode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`${cfg.endpoint}/${editingId}`, form);
        toast.success('Updated successfully');
      } else {
        await api.post(cfg.endpoint, form);
        toast.success('Created successfully');
      }
      setForm({});
      setEditingId(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    try {
      await api.delete(`${cfg.endpoint}/${id}`);
      toast.success('Deleted');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="font-serif text-3xl font-bold text-navy">{cfg.title}</h2>

      <form onSubmit={handleSubmit} className="card-surface grid gap-4 p-5 sm:grid-cols-3">
        {cfg.fields.map((f) => (
          <div key={f.key}>
            <label className="mb-1 block text-xs font-semibold text-navy">{f.label}</label>
            <input
              type={f.type || 'text'}
              required={Boolean(f.required)}
              value={form[f.key] ?? ''}
              onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
              className="input-field"
            />
          </div>
        ))}
        <div className="flex items-end gap-2 sm:col-span-3">
          <button type="submit" className="btn-primary">
            <Plus className="h-4 w-4" />
            {editingId ? 'Save Changes' : 'Add Entry'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm({});
              }}
              className="btn-outline"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-beige bg-cream/60 text-xs uppercase text-slate">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Details</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige">
              {items.map((item) => (
                <tr key={item._id}>
                  <td className="px-5 py-3.5 font-semibold text-navy">{item.name}</td>
                  <td className="px-5 py-3.5 text-xs text-slate">
                    {item.description || item.bio || item.country || item.nationality || '—'}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(item._id);
                        setForm(item);
                      }}
                      className="mr-2 rounded p-1.5 text-navy hover:bg-cream"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item._id)}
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
      )}
    </div>
  );
}
