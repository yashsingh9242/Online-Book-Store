import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  BookOpen,
  Library,
  Truck,
  ShieldCheck,
  Quote,
  Sparkles,
  Star,
  Compass,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import BookCard from '../../components/BookCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatCurrency, getErrorMessage, resolveAssetUrl } from '../../utils/formatters';

function BookShelfSection({ kicker, title, subtitle, books, viewAllLink, mutedBg = false }) {
  if (!books || books.length === 0) return null;
  return (
    <section className={mutedBg ? 'border-y border-beige/80 bg-cream/45 py-16' : 'py-16'}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="section-kicker">{kicker}</p>
            <h2 className="mt-1.5 font-serif text-3xl font-bold text-navy sm:text-4xl">
              {title}
            </h2>
            {subtitle && <p className="mt-1.5 text-sm text-slate">{subtitle}</p>}
          </div>
          {viewAllLink && (
            <Link
              to={viewAllLink}
              className="group inline-flex items-center gap-2 rounded-full border border-sand bg-white px-4 py-2 text-xs font-semibold text-navy shadow-sm transition-all hover:border-navy hover:bg-navy hover:text-ivory"
            >
              View Full Shelf
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {books.slice(0, 4).map((book) => (
            <BookCard key={book._id} book={book} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const [data, setData] = useState({
    featured: [],
    bestSellers: [],
    newArrivals: [],
    trending: [],
    specialOffers: [],
    recentlyAdded: [],
    categories: [],
    banners: [],
    testimonials: [],
  });

  useEffect(() => {
    let active = true;
    const loadHome = async () => {
      try {
        const [
          featuredRes,
          bestRes,
          trendingRes,
          offerRes,
          recentRes,
          catRes,
          siteRes,
        ] = await Promise.all([
          api.get('/books?featured=true&limit=4'),
          api.get('/books?bestSeller=true&limit=4'),
          api.get('/books?trending=true&limit=4'),
          api.get('/books?specialOffer=true&limit=4'),
          api.get('/books?sort=newest&limit=8'),
          api.get('/categories'),
          api.get('/contact/site-data'),
        ]);

        if (!active) return;
        const recentBooks = recentRes.data.books || [];
        setData({
          featured: featuredRes.data.books || [],
          bestSellers: bestRes.data.books || [],
          newArrivals: recentBooks.slice(0, 4),
          trending: trendingRes.data.books || [],
          specialOffers: offerRes.data.books || [],
          recentlyAdded:
            recentBooks.slice(4, 8).length > 0
              ? recentBooks.slice(4, 8)
              : recentBooks.slice(0, 4),
          categories: catRes.data.categories || [],
          banners: siteRes.data.banners || [],
          testimonials: siteRes.data.testimonials || [],
        });
      } catch {
        // Fallback cleanly
      } finally {
        if (active) setLoading(false);
      }
    };
    loadHome();
    return () => {
      active = false;
    };
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/books?search=${encodeURIComponent(q)}` : '/books');
  };

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    try {
      const res = await api.post('/contact/newsletter', { email: newsletterEmail });
      toast.success(res.data.message);
      setNewsletterEmail('');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubscribing(false);
    }
  };

  const heroBanner = data.banners.find((b) => b.placement === 'hero') || {
    badgeText: 'AUTUMN CURATION · 2026',
    title: 'Books Worth Keeping. A Library Worth Visiting.',
    subtitle:
      'Discover curated collector editions for your personal shelf, or borrow from our quiet lending collection with instant online reservations.',
    ctaText: 'Explore Bookstore',
    ctaLink: '/books',
  };

  const offerBanner = data.banners.find((b) => b.placement === 'offer');

  if (loading) {
    return <LoadingSpinner fullScreen label="Preparing the reading room..." />;
  }

  const spotlightBooks = data.featured.slice(0, 3);

  return (
    <div>
      {/* Editorial Hero Stage */}
      <section className="relative overflow-hidden border-b border-beige bg-gradient-to-b from-cream/85 via-ivory to-ivory">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20 lg:px-8">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-sand bg-white px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-terracotta shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-gold" />
              {heroBanner.badgeText}
            </span>

            <h1 className="mt-6 font-serif text-4xl font-bold leading-[1.06] text-navy sm:text-5xl lg:text-6xl">
              {heroBanner.title}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate sm:text-lg">
              {heroBanner.subtitle}
            </p>

            {/* Elevated Search Input */}
            <form
              onSubmit={handleHeroSearch}
              className="mt-8 flex max-w-xl flex-col gap-2.5 rounded-2xl border border-beige bg-white p-2 shadow-card sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by book title, author, or ISBN..."
                  className="w-full rounded-xl bg-transparent py-3 pl-10 pr-4 text-sm text-charcoal placeholder:text-slate/70 focus:outline-none"
                />
              </div>
              <button type="submit" className="btn-primary rounded-xl px-6 py-3">
                Search Catalog
              </button>
            </form>

            {/* Quick Category Pills */}
            {data.categories.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate mr-1">Popular:</span>
                {data.categories.slice(0, 4).map((cat) => (
                  <Link
                    key={cat._id}
                    to={`/books?category=${cat.slug}`}
                    className="rounded-full border border-beige bg-white px-3 py-1 text-xs font-medium text-navy transition-colors hover:border-navy hover:bg-cream"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to={heroBanner.ctaLink || '/books'} className="btn-primary">
                {heroBanner.ctaText || 'Explore Catalog'} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/books?availability=library" className="btn-outline">
                <Library className="h-4 w-4 text-sage" /> Borrow from Library
              </Link>
            </div>
          </div>

          {/* Right Velvet Navy Book Showcase Stage */}
          <div className="lg:col-span-6">
            <div className="relative rounded-3xl border border-gold/30 bg-gradient-to-br from-navy via-navy to-navy-dark p-6 sm:p-8 shadow-elevated">
              <div className="flex items-center justify-between border-b border-ivory/10 pb-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-gold">
                    Curator&apos;s Reading Table
                  </p>
                  <p className="font-serif text-xl font-bold text-ivory">
                    Featured Collector Editions
                  </p>
                </div>
                <Link
                  to="/books?featured=true"
                  className="rounded-full border border-ivory/20 px-3 py-1 text-xs font-medium text-ivory/85 hover:bg-ivory/10"
                >
                  See All
                </Link>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-4">
                {spotlightBooks.map((book, idx) => (
                  <Link
                    key={book._id}
                    to={`/books/${book._id}`}
                    className={`group block transition-all duration-300 hover:-translate-y-2 ${
                      idx === 1 ? '-translate-y-2' : ''
                    }`}
                  >
                    <div className="book-spine-frame aspect-[3/4] overflow-hidden rounded-[4px] shadow-elevated ring-1 ring-white/15">
                      <img
                        src={resolveAssetUrl(book.coverImage)}
                        alt={book.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <p className="mt-3 truncate font-serif text-sm font-bold text-ivory group-hover:text-gold">
                      {book.title}
                    </p>
                    <p className="truncate text-[11px] text-ivory/65">{book.author?.name}</p>
                    <p className="mt-1 text-xs font-bold text-gold">
                      {formatCurrency(book.effectivePrice ?? book.price)}
                    </p>
                  </Link>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ivory/10 bg-navy-light/50 px-4 py-3 text-xs text-ivory/85">
                <span className="inline-flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  Live MongoDB Catalog · Store &amp; Library Synced
                </span>
                <span className="font-semibold text-gold">14-Day Lending Available</span>
              </div>
            </div>
          </div>
        </div>

        {/* Value Pillars Bar */}
        <div className="border-t border-beige/80 bg-white/85">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 py-6 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
            {[
              { icon: BookOpen, title: 'Curated Editions', desc: 'Verified ISBNs & archival wraps' },
              { icon: Library, title: 'Separate Lending Shelf', desc: 'Physical copies reserved fairly' },
              { icon: Truck, title: 'Free Delivery ₹799+', desc: 'Tracked shipping & PDF invoices' },
              { icon: ShieldCheck, title: 'COD & Razorpay', desc: 'Verified & flexible checkout' },
            ].map((p) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.title}
                  className="flex items-center gap-3.5 rounded-xl border border-beige/60 bg-ivory/60 px-4 py-3"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-cream text-terracotta">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-navy">{p.title}</p>
                    <p className="text-xs text-slate">{p.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Books */}
      <BookShelfSection
        kicker="Editors' Choice"
        title="Featured Books"
        subtitle="Essential volumes selected by our booksellers and head librarian."
        books={data.featured}
        viewAllLink="/books?featured=true"
      />

      {/* Popular Categories */}
      {data.categories.length > 0 && (
        <section className="border-y border-beige/80 bg-cream/55 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="section-kicker">Explore By Subject</p>
                <h2 className="mt-1.5 font-serif text-3xl font-bold text-navy sm:text-4xl">
                  Popular Categories
                </h2>
              </div>
              <Link
                to="/categories"
                className="group inline-flex items-center gap-2 rounded-full border border-sand bg-white px-4 py-2 text-xs font-semibold text-navy shadow-sm transition-all hover:border-navy hover:bg-navy hover:text-ivory"
              >
                All Categories <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.categories.slice(0, 6).map((cat) => (
                <Link
                  key={cat._id}
                  to={`/books?category=${cat.slug}`}
                  className="group card-surface flex items-center justify-between p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-navy/35 hover:shadow-card"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cream text-navy transition-colors group-hover:bg-navy group-hover:text-gold">
                      <Compass className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-serif text-xl font-bold text-navy group-hover:text-terracotta">
                        {cat.name}
                      </h3>
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate">{cat.description}</p>
                    </div>
                  </div>
                  <span className="ml-3 shrink-0 rounded-full bg-cream px-3 py-1 text-xs font-bold text-navy">
                    {cat.bookCount || 0}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Best Sellers */}
      <BookShelfSection
        kicker="Reader Favorites"
        title="Best Sellers"
        subtitle="Most purchased volumes across our online bookstore."
        books={data.bestSellers}
        viewAllLink="/books?sort=popular"
      />

      {/* Special Offers Banner */}
      <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-gold/30 bg-gradient-to-r from-navy-dark via-navy to-navy-light px-6 py-12 text-ivory shadow-elevated sm:px-12">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-gold">
                <Sparkles className="h-4 w-4" />
                {offerBanner?.badgeText || 'Seasonal Reader Privilege'}
              </div>
              <h2 className="mt-2 font-serif text-3xl font-bold text-ivory sm:text-4xl">
                {offerBanner?.title || 'Save up to 20% on Selected Editions · Code READ15'}
              </h2>
              <p className="mt-2.5 max-w-xl text-sm text-ivory/80">
                {offerBanner?.subtitle ||
                  'Apply promo code READ15 at checkout for 15% off bookstore orders above ₹500.'}
              </p>
            </div>
            <Link
              to="/books?specialOffer=true"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gold px-6 py-3.5 text-sm font-bold text-navy-dark shadow-md transition-transform hover:-translate-y-0.5 hover:bg-ivory"
            >
              Shop Special Offers <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <BookShelfSection
        kicker="Limited Reductions"
        title="Special Offers"
        subtitle="Handpicked hardcovers and paperbacks with bookstore markdowns."
        books={data.specialOffers}
        viewAllLink="/books?specialOffer=true"
      />

      {/* New Arrivals */}
      <BookShelfSection
        kicker="Fresh On The Shelf"
        title="New Arrivals"
        subtitle="Recently cataloged additions to the bookstore and reading room."
        books={data.newArrivals}
        viewAllLink="/books?sort=newest"
        mutedBg
      />

      {/* Trending Books */}
      <BookShelfSection
        kicker="In Demand"
        title="Trending Books"
        subtitle="Widely discussed titles across reading groups and library borrowers."
        books={data.trending}
        viewAllLink="/books?trending=true"
      />

      {/* Recently Added */}
      <BookShelfSection
        kicker="Catalog Archive"
        title="Recently Added Books"
        subtitle="Explore our newest ISBN acquisitions."
        books={data.recentlyAdded}
        viewAllLink="/books"
        mutedBg
      />

      {/* Testimonials */}
      {data.testimonials.length > 0 && (
        <section className="py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 text-center">
              <p className="section-kicker">Reader Notes</p>
              <h2 className="mt-1.5 font-serif text-3xl font-bold text-navy sm:text-4xl">
                From Our Members &amp; Patrons
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {data.testimonials.slice(0, 3).map((t) => (
                <div
                  key={t._id}
                  className="card-surface flex flex-col justify-between p-7 transition-all hover:shadow-card"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <Quote className="h-6 w-6 text-terracotta/60" />
                      <div className="flex gap-0.5">
                        {Array.from({ length: t.rating || 5 }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-amberwarm text-amberwarm" />
                        ))}
                      </div>
                    </div>
                    {t.title && (
                      <h4 className="mt-4 font-serif text-xl font-bold text-navy">{t.title}</h4>
                    )}
                    <p className="mt-2 text-sm leading-relaxed text-slate">{t.comment}</p>
                  </div>
                  <div className="mt-6 flex items-center gap-3 border-t border-beige pt-4 text-xs">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-cream font-bold text-navy">
                      {(t.user?.name || 'P').charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-navy">{t.user?.name || 'Patron'}</p>
                      <p className="text-slate">on {t.book?.title}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter */}
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-8 rounded-3xl border border-beige bg-cream/85 p-8 shadow-soft sm:p-12 lg:flex-row">
          <div className="max-w-xl">
            <p className="section-kicker">Literary Dispatch</p>
            <h2 className="mt-1.5 font-serif text-3xl font-bold text-navy sm:text-4xl">
              Receive curated reading lists &amp; library arrivals
            </h2>
            <p className="mt-2 text-sm text-slate">
              A biweekly note on new acquisitions, reading room notes, and seasonal bookstore offers.
            </p>
          </div>
          <form onSubmit={handleSubscribe} className="flex w-full max-w-md flex-col gap-2.5 sm:flex-row">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-field flex-1 bg-white py-3"
            />
            <button type="submit" disabled={subscribing} className="btn-primary shrink-0 px-6 py-3">
              {subscribing ? 'Joining...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
