import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatCurrency, getErrorMessage, resolveAssetUrl } from '../../utils/formatters';

const EMPTY_BOOK = {
  title: '',
  isbn: '',
  author: '',
  publisher: '',
  category: '',
  description: '',
  price: '',
  discountPercent: 0,
  language: 'English',
  pages: '',
  publicationDate: '2024-01-01',
  format: 'Paperback',
  storeStock: 10,
  libraryTotalCopies: 2,
  shelfLocation: 'Main Reading Room',
  coverImage: '',
  isFeatured: false,
  isBestSeller: false,
  isTrending: false,
  isSpecialOffer: false,
};

export default function AdminBooksPage() {
  const [books, setBooks] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [publishers, setPublishers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_BOOK);
  const [coverFile, setCoverFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [booksRes, authRes, pubRes, catRes] = await Promise.all([
        api.get(`/books?limit=50&includeInactive=true&search=${encodeURIComponent(search)}`),
        api.get('/authors'),
        api.get('/publishers'),
        api.get('/categories'),
      ]);
      setBooks(booksRes.data.books || []);
      setAuthors(authRes.data.authors || []);
      setPublishers(pubRes.data.publishers || []);
      setCategories(catRes.data.categories || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setCoverFile(null);
    setForm({
      ...EMPTY_BOOK,
      author: authors[0]?._id || '',
      publisher: publishers[0]?._id || '',
      category: categories[0]?._id || '',
    });
    setShowForm(true);
  };

  const openEdit = (book) => {
    setEditingId(book._id);
    setCoverFile(null);
    setForm({
      title: book.title,
      isbn: book.isbn,
      author: book.author?._id || book.author,
      publisher: book.publisher?._id || book.publisher,
      category: book.category?._id || book.category,
      description: book.description,
      price: book.price,
      discountPercent: book.discountPercent || 0,
      language: book.language || 'English',
      pages: book.pages,
      publicationDate: book.publicationDate ? book.publicationDate.slice(0, 10) : '2024-01-01',
      format: book.format || 'Paperback',
      storeStock: book.storeStock,
      libraryTotalCopies: book.libraryTotalCopies,
      shelfLocation: book.shelfLocation || 'Main Reading Room',
      coverImage: book.coverImage || '',
      isFeatured: Boolean(book.isFeatured),
      isBestSeller: Boolean(book.isBestSeller),
      isTrending: Boolean(book.isTrending),
      isSpecialOffer: Boolean(book.isSpecialOffer),
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (coverFile) fd.append('cover', coverFile);

      if (editingId) {
        await api.put(`/books/${editingId}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Book updated');
      } else {
        await api.post('/books', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Book added to catalog');
      }
      setShowForm(false);
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (book) => {
    if (!window.confirm(`Delete "${book.title}"?`)) return;
    try {
      await api.delete(`/books/${book._id}`);
      toast.success('Book deleted');
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-3xl font-bold text-navy">Books Management</h2>
          <p className="text-xs text-slate">
            Manage store stock, physical library copies, ISBNs, and book covers
          </p>
        </div>
        <div className="flex gap-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter title / ISBN..."
            className="input-field w-52"
          />
          <button type="button" onClick={loadAll} className="btn-secondary">
            Filter
          </button>
          <button type="button" onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" /> Add Book
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card-surface space-y-4 p-6">
          <div className="flex items-center justify-between border-b border-beige pb-3">
            <h3 className="font-serif text-2xl font-bold text-navy">
              {editingId ? 'Edit Book' : 'Add New Book'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs font-semibold text-terracotta hover:underline"
            >
              Cancel
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">ISBN-10 or ISBN-13 *</label>
              <input
                type="text"
                required
                value={form.isbn}
                onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                placeholder="9780143127741"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Author *</label>
              <select
                required
                value={form.author}
                onChange={(e) => setForm({ ...form, author: e.target.value })}
                className="input-field"
              >
                {authors.map((a) => (
                  <option key={a._id} value={a._id}>{a.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Publisher *</label>
              <select
                required
                value={form.publisher}
                onChange={(e) => setForm({ ...form, publisher: e.target.value })}
                className="input-field"
              >
                {publishers.map((p) => (
                  <option key={p._id} value={p._id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Category *</label>
              <select
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input-field"
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Format</label>
              <select
                value={form.format}
                onChange={(e) => setForm({ ...form, format: e.target.value })}
                className="input-field"
              >
                <option value="Paperback">Paperback</option>
                <option value="Hardcover">Hardcover</option>
                <option value="Trade Paperback">Trade Paperback</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Price (₹) *</label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Discount (%)</label>
              <input
                type="number"
                min="0"
                max="90"
                value={form.discountPercent}
                onChange={(e) => setForm({ ...form, discountPercent: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Pages *</label>
              <input
                type="number"
                required
                min="1"
                value={form.pages}
                onChange={(e) => setForm({ ...form, pages: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Publication Date *</label>
              <input
                type="date"
                required
                value={form.publicationDate}
                onChange={(e) => setForm({ ...form, publicationDate: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Language</label>
              <input
                type="text"
                value={form.language}
                onChange={(e) => setForm({ ...form, language: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Shelf Location</label>
              <input
                type="text"
                value={form.shelfLocation}
                onChange={(e) => setForm({ ...form, shelfLocation: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Online Store Stock (For Sale)
              </label>
              <input
                type="number"
                min="0"
                value={form.storeStock}
                onChange={(e) => setForm({ ...form, storeStock: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Physical Library Copies (For Lending)
              </label>
              <input
                type="number"
                min="0"
                value={form.libraryTotalCopies}
                onChange={(e) => setForm({ ...form, libraryTotalCopies: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Cover Image URL</label>
              <input
                type="text"
                value={form.coverImage}
                onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                placeholder="https://... or upload file"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Or Upload Cover File (Cloudinary / Local)
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-sand bg-cream px-4 py-2 text-xs font-medium text-navy hover:bg-beige">
              <Upload className="h-4 w-4" />
              {coverFile ? coverFile.name : 'Choose cover image (JPG, PNG, WEBP)'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Description *</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="flex flex-wrap gap-5 text-xs font-medium text-navy">
            {[
              ['isFeatured', 'Featured'],
              ['isBestSeller', 'Best Seller'],
              ['isTrending', 'Trending'],
              ['isSpecialOffer', 'Special Offer'],
            ].map(([key, label]) => (
              <label key={key} className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                />
                {label}
              </label>
            ))}
          </div>

          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : editingId ? 'Update Book' : 'Create Book'}
          </button>
        </form>
      )}

      {loading ? (
        <LoadingSpinner label="Loading books..." />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-beige bg-cream/60 text-xs uppercase text-slate">
              <tr>
                <th className="px-4 py-3">Book</th>
                <th className="px-4 py-3">ISBN</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Store Stock</th>
                <th className="px-4 py-3">Library (Avail / Total)</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige">
              {books.map((book) => (
                <tr key={book._id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={resolveAssetUrl(book.coverImage)}
                        alt={book.title}
                        className="h-12 w-9 rounded-sm object-cover"
                      />
                      <div>
                        <p className="font-semibold text-navy">{book.title}</p>
                        <p className="text-xs text-slate">
                          {book.author?.name} · {book.category?.name}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate">{book.isbn}</td>
                  <td className="px-4 py-3 font-semibold text-navy">
                    {formatCurrency(book.price)}
                    {book.discountPercent > 0 && (
                      <span className="ml-1 text-xs text-terracotta">(-{book.discountPercent}%)</span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-medium">{book.storeStock}</td>
                  <td className="px-4 py-3 text-xs">
                    <span className="font-semibold text-sage">{book.libraryAvailableCopies}</span> /{' '}
                    {book.libraryTotalCopies}{' '}
                    <span className="text-slate">({book.libraryBorrowedCopies} out)</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(book)}
                        className="rounded p-1.5 text-navy hover:bg-cream"
                        title="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(book)}
                        className="rounded p-1.5 text-terracotta hover:bg-rose-50"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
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
