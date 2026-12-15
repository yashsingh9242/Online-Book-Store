import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import api from '../../services/api';
import BookCard from '../../components/BookCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

export default function BooksCatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');

  const currentFilters = {
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    minRating: searchParams.get('minRating') || '',
    availability: searchParams.get('availability') || '',
    featured: searchParams.get('featured') || '',
    trending: searchParams.get('trending') || '',
    specialOffer: searchParams.get('specialOffer') || '',
    sort: searchParams.get('sort') || 'newest',
    page: Number(searchParams.get('page')) || 1,
  };

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setSearchInput(searchParams.get('search') || '');
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    const fetchBooks = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        Object.entries(currentFilters).forEach(([k, v]) => {
          if (v !== '' && v !== null && v !== undefined) params.set(k, v);
        });
        params.set('limit', '12');

        const { data } = await api.get(`/books?${params.toString()}`);
        if (!active) return;
        setBooks(data.books || []);
        setPagination(data.pagination || { total: 0, page: 1, pages: 1 });
      } catch {
        if (active) setBooks([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchBooks();
    return () => {
      active = false;
    };
  }, [searchParams]);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.set('page', '1');
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateFilter('search', searchInput.trim());
  };

  return (
    <div>
      {/* Editorial Header Banner */}
      <section className="border-b border-beige bg-cream/60 py-10">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-end lg:px-8">
          <div>
            <p className="section-kicker">BookNest Catalog</p>
            <h1 className="mt-1.5 font-serif text-4xl font-bold text-navy sm:text-5xl">
              Books &amp; Library Editions
            </h1>
            <p className="mt-1.5 text-sm text-slate">
              Showing <strong className="text-navy">{pagination.total}</strong> verified edition
              {pagination.total === 1 ? '' : 's'} across our bookstore and lending shelves
            </p>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="flex w-full max-w-md gap-2 rounded-xl border border-beige bg-white p-1.5 shadow-sm"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search title, author, or ISBN..."
                className="w-full rounded-lg py-2 pl-9 pr-3 text-sm text-charcoal focus:outline-none"
              />
            </div>
            <button type="submit" className="btn-primary rounded-lg px-4 py-2 text-xs">
              Search
            </button>
          </form>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Sticky Filter Sidebar */}
          <aside className="lg:col-span-3">
            <div className="card-surface sticky top-28 space-y-5 p-6">
              <div className="flex items-center justify-between border-b border-beige pb-3.5">
                <span className="inline-flex items-center gap-2 text-sm font-bold text-navy">
                  <SlidersHorizontal className="h-4 w-4 text-terracotta" /> Refine Shelves
                </span>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 rounded-full bg-cream px-2.5 py-1 text-[11px] font-semibold text-terracotta hover:bg-beige"
                >
                  <X className="h-3 w-3" /> Reset
                </button>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate">
                  Category
                </label>
                <select
                  value={currentFilters.category}
                  onChange={(e) => updateFilter('category', e.target.value)}
                  className="input-field"
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat.slug}>
                      {cat.name} ({cat.bookCount || 0})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate">
                  Availability
                </label>
                <div className="space-y-1.5">
                  {[
                    ['', 'All Editions'],
                    ['store', 'In Store Stock (Buy)'],
                    ['library', 'Library Copy Free (Borrow)'],
                  ].map(([val, lbl]) => (
                    <button
                      key={val || 'all'}
                      type="button"
                      onClick={() => updateFilter('availability', val)}
                      className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                        currentFilters.availability === val
                          ? 'border-navy bg-navy text-ivory'
                          : 'border-beige bg-ivory/60 text-navy hover:bg-cream'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate">
                  Price Range (₹)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="0"
                    placeholder="Min"
                    value={currentFilters.minPrice}
                    onChange={(e) => updateFilter('minPrice', e.target.value)}
                    className="input-field"
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Max"
                    value={currentFilters.maxPrice}
                    onChange={(e) => updateFilter('maxPrice', e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate">
                  Minimum Rating
                </label>
                <select
                  value={currentFilters.minRating}
                  onChange={(e) => updateFilter('minRating', e.target.value)}
                  className="input-field"
                >
                  <option value="">Any Rating</option>
                  <option value="4">4★ &amp; above</option>
                  <option value="3">3★ &amp; above</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate">
                  Sort Order
                </label>
                <select
                  value={currentFilters.sort}
                  onChange={(e) => updateFilter('sort', e.target.value)}
                  className="input-field"
                >
                  <option value="newest">Newest Arrivals</option>
                  <option value="popular">Most Popular</option>
                  <option value="rating">Highest Rated</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="title">Title: A to Z</option>
                </select>
              </div>
            </div>
          </aside>

          {/* Grid */}
          <div className="lg:col-span-9">
            {loading ? (
              <LoadingSpinner label="Searching the shelves..." />
            ) : books.length === 0 ? (
              <EmptyState
                title="No matching books found"
                description="Try adjusting your search keywords, category, or price filters."
                actionLabel="Clear Filters"
                onAction={resetFilters}
              />
            ) : (
              <>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {books.map((book) => (
                    <BookCard key={book._id} book={book} />
                  ))}
                </div>

                {pagination.pages > 1 && (
                  <div className="mt-10 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      disabled={pagination.page <= 1}
                      onClick={() => updateFilter('page', String(pagination.page - 1))}
                      className="btn-outline px-4 py-2 text-xs"
                    >
                      Previous
                    </button>
                    <span className="rounded-lg bg-cream px-4 py-2 text-xs font-semibold text-navy">
                      Page {pagination.page} of {pagination.pages}
                    </span>
                    <button
                      type="button"
                      disabled={pagination.page >= pagination.pages}
                      onClick={() => updateFilter('page', String(pagination.page + 1))}
                      className="btn-outline px-4 py-2 text-xs"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
