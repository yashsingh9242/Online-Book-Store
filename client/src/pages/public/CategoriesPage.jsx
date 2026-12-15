import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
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
    <div>
      <section className="border-b border-beige bg-cream/60 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="section-kicker">Browse By Subject</p>
          <h1 className="mt-1.5 font-serif text-4xl font-bold text-navy sm:text-5xl">
            Curated Subjects &amp; Shelves
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate">
            Navigate our bookstore and physical library shelves across fiction, history, philosophy, design, engineering, and verse.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/books?category=${cat.slug}`}
              className="group card-surface flex flex-col justify-between p-7 transition-all duration-200 hover:-translate-y-1 hover:border-navy/40 hover:shadow-card"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cream text-navy transition-colors group-hover:bg-navy group-hover:text-gold">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-cream px-3.5 py-1 text-xs font-bold text-navy">
                    {cat.bookCount || 0} titles
                  </span>
                </div>
                <h2 className="mt-5 font-serif text-2xl font-bold text-navy group-hover:text-terracotta">
                  {cat.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate">
                  {cat.description || 'Explore curated editions and library titles in this collection.'}
                </p>
              </div>
              <div className="mt-6 flex items-center gap-2 border-t border-beige pt-4 text-xs font-bold uppercase tracking-wider text-navy">
                Explore Shelf <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
