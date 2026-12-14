import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FolderOpen } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner fullScreen label="Loading categories..." />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-beige pb-6">
        <p className="section-kicker">Browse By Subject</p>
        <h1 className="mt-1 font-serif text-4xl font-bold text-navy">Curated Categories</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate">
          Navigate our shelves across literature, history, science, architecture, and craft.
        </p>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <Link
            key={cat._id}
            to={`/books?category=${cat.slug}`}
            className="card-surface group flex flex-col justify-between p-6 transition-all hover:-translate-y-0.5 hover:shadow-card"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-cream text-navy">
                  <FolderOpen className="h-5 w-5" />
                </div>
                <span className="rounded-full bg-cream px-3 py-1 text-xs font-semibold text-navy">
                  {cat.bookCount || 0} books
                </span>
              </div>
              <h2 className="mt-4 font-serif text-2xl font-bold text-navy group-hover:text-terracotta">
                {cat.name}
              </h2>
              <p className="mt-2 text-sm text-slate">
                {cat.description || 'Explore curated editions and library titles in this collection.'}
              </p>
            </div>
            <div className="mt-6 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-navy">
              Explore Shelf <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
