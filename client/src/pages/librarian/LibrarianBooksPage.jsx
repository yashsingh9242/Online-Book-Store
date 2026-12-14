import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getErrorMessage } from '../../utils/formatters';

export default function LibrarianBooksPage() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(
        `/books?limit=50&search=${encodeURIComponent(search)}`
      );
      setBooks(data.books || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-3xl font-bold text-navy">Library Shelf Catalog</h2>
          <p className="text-xs text-slate">
            Physical lending copies, shelf locations, and circulation availability
          </p>
        </div>
        <div className="flex gap-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, author, ISBN..."
            className="input-field w-56"
          />
          <button type="button" onClick={load} className="btn-secondary">
            Search
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-beige bg-cream/60 text-xs uppercase text-slate">
              <tr>
                <th className="px-4 py-3">Title &amp; Author</th>
                <th className="px-4 py-3">ISBN</th>
                <th className="px-4 py-3">Shelf Location</th>
                <th className="px-4 py-3">Total Copies</th>
                <th className="px-4 py-3">Available</th>
                <th className="px-4 py-3">Borrowed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige">
              {books.map((b) => (
                <tr key={b._id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-navy">{b.title}</p>
                    <p className="text-xs text-slate">{b.author?.name}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate">{b.isbn}</td>
                  <td className="px-4 py-3 text-xs font-medium text-navy">{b.shelfLocation}</td>
                  <td className="px-4 py-3">{b.libraryTotalCopies}</td>
                  <td className="px-4 py-3 font-bold text-sage">{b.libraryAvailableCopies}</td>
                  <td className="px-4 py-3 font-semibold text-amberwarm">
                    {b.libraryBorrowedCopies}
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
