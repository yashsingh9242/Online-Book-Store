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
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import BookCard from '../../components/BookCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getErrorMessage } from '../../utils/formatters';

function BookShelfSection({ kicker, title, subtitle, books, viewAllLink }) {
  if (!books || books.length === 0) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="section-kicker">{kicker}</p>
          <h2 className="mt-1 font-serif text-3xl font-bold text-navy sm:text-4xl">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-slate">{subtitle}</p>}
        </div>
        {viewAllLink && (
          <Link
            to={viewAllLink}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-terracotta"
          >
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {books.slice(0, 4).map((book) => (
          <BookCard key={book._id} book={book} />
        ))}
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
          recentlyAdded: recentBooks.slice(4, 8).length > 0 ? recentBooks.slice(4, 8) : recentBooks.slice(0, 4),
          categories: catRes.data.categories || [],
          banners: siteRes.data.banners || [],
          testimonials: siteRes.data.testimonials || [],
        });
      } catch {
        // Fallback cleanly to empty arrays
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
      'Discover curated editions for your personal shelf, or borrow from our quiet lending collection with instant online reservations.',
    ctaText: 'Explore Books Catalog',
    ctaLink: '/books',
  };

  const offerBanner = data.banners.find((b) => b.placement === 'offer');

  if (loading) {
    return <LoadingSpinner fullScreen label="Preparing the reading room..." />;
  }

  return (
    <div>
      {/* Editorial Hero Banner + Integrated Search */}
      <section className="border-b border-beige bg-cream/70">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20 lg:px-8">
          <div className="lg:col-span-7">
            <span className="inline-block rounded-full border border-sand bg-ivory px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-terracotta">
              {heroBanner.badgeText}
            </span>
            <h1 className="mt-5 font-serif text-4xl font-bold leading-[1.1] text-navy sm:text-5xl lg:text-6xl">
              {heroBanner.title}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate sm:text-lg">
              {heroBanner.subtitle}
            </p>

            {/* Hero Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="mt-8 flex max-w-xl flex-col gap-2.5 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by book title, author, or ISBN..."
                  className="input-field h-12 pl-10 pr-4 shadow-soft"
                />
              </div>
              <button type="submit" className="btn-primary h-12 px-6">
                Search Catalog
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link to={heroBanner.ctaLink || '/books'} className="btn-outline">
                {heroBanner.ctaText || 'Browse Bookstore'} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/books?availability=library"
                className="text-sm font-semibold text-navy underline decoration-sand underline-offset-4 hover:text-terracotta"
              >
                Browse Available Library Copies
              </Link>
            </div>
          </div>

          {/* Editorial Trio Showcase */}
          <div className="lg:col-span-5">
            <div className="grid grid-cols-2 gap-4 rounded-xl border border-beige bg-ivory p-5 shadow-card">
              {data.featured.slice(0, 2).map((book, idx) => (
                <Link
                  key={book._id}
                  to={`/books/${book._id}`}
                  className={`group block rounded-lg border border-beige bg-white p-3 transition-transform hover:-translate-y-1 ${
                    idx === 1 ? 'mt-6' : ''
                  }`}
                >
                  <img
                    src={book.coverImage}
                    alt={book.title}
                    className="aspect-[3/4] w-full rounded-sm object-cover"
                  />
                  <p className="mt-2.5 truncate font-serif text-sm font-semibold text-navy group-hover:text-terracotta">
                    {book.title}
                  </p>
                  <p className="truncate text-xs text-slate">{book.author?.name}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Value Pillars */}
        <div className="border-t border-beige bg-ivory">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-4 lg:px-8">
            <div className="flex items-center gap-3">
              <BookOpen className="h-5 w-5 shrink-0 text-terracotta" />
              <div>
                <p className="text-xs font-semibold text-navy">Curated Editions</p>
                <p className="text-xs text-slate">Verified ISBNs &amp; archival wraps</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Library className="h-5 w-5 shrink-0 text-terracotta" />
              <div>
                <p className="text-xs font-semibold text-navy">Lending Library</p>
                <p className="text-xs text-slate">Separate physical shelf copies</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Truck className="h-5 w-5 shrink-0 text-terracotta" />
              <div>
                <p className="text-xs font-semibold text-navy">Free Delivery ₹799+</p>
                <p className="text-xs text-slate">Tracked shipping &amp; PDF invoices</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-5 w-5 shrink-0 text-terracotta" />
              <div>
                <p className="text-xs font-semibold text-navy">COD &amp; Razorpay</p>
                <p className="text-xs text-slate">Flexible, verified payments</p>
              </div>
            </div>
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
        <section className="border-y border-beige bg-cream/60 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <p className="section-kicker">Explore By Subject</p>
                <h2 className="mt-1 font-serif text-3xl font-bold text-navy sm:text-4xl">
                  Popular Categories
                </h2>
              </div>
              <Link
                to="/categories"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-terracotta"
              >
                All Categories <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.categories.slice(0, 6).map((cat) => (
                <Link
                  key={cat._id}
                  to={`/books?category=${cat.slug}`}
                  className="card-surface flex items-center justify-between p-5 transition-colors hover:border-navy/40 hover:bg-ivory"
                >
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-navy">{cat.name}</h3>
                    <p className="mt-1 line-clamp-1 text-xs text-slate">{cat.description}</p>
                  </div>
                  <span className="ml-4 shrink-0 rounded-full bg-cream px-3 py-1 text-xs font-semibold text-navy">
                    {cat.bookCount || 0} titles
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

      {/* Special Offers Banner + Books */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-sand bg-navy px-6 py-10 text-ivory sm:px-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-sand">
                <Sparkles className="h-3.5 w-3.5" />
                {offerBanner?.badgeText || 'Seasonal Privilege'}
              </div>
              <h2 className="mt-2 font-serif text-3xl font-bold text-ivory sm:text-4xl">
                {offerBanner?.title || 'Save up to 20% on Selected Editions · Code READ15'}
              </h2>
              <p className="mt-2 max-w-xl text-sm text-ivory/80">
                {offerBanner?.subtitle ||
                  'Apply promo code READ15 at checkout for 15% off orders above ₹500.'}
              </p>
            </div>
            <Link
              to="/books?specialOffer=true"
              className="inline-flex shrink-0 items-center gap-2 rounded-md bg-ivory px-6 py-3 text-sm font-semibold text-navy hover:bg-cream"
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
      />

      {/* Testimonials */}
      {data.testimonials.length > 0 && (
        <section className="border-t border-beige bg-cream/60 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 text-center">
              <p className="section-kicker">Reader Notes</p>
              <h2 className="mt-1 font-serif text-3xl font-bold text-navy sm:text-4xl">
                From Our Members &amp; Patrons
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {data.testimonials.slice(0, 3).map((t) => (
                <div key={t._id} className="card-surface flex flex-col justify-between p-6">
                  <div>
                    <Quote className="h-6 w-6 text-terracotta/60" />
                    {t.title && (
                      <h4 className="mt-3 font-serif text-lg font-semibold text-navy">
                        {t.title}
                      </h4>
                    )}
                    <p className="mt-2 text-sm leading-relaxed text-slate">{t.comment}</p>
                  </div>
                  <div className="mt-5 border-t border-beige pt-3 text-xs">
                    <span className="font-semibold text-navy">{t.user?.name || 'Patron'}</span>
                    <span className="text-slate"> · on {t.book?.title}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter Subscription */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="card-surface flex flex-col items-center justify-between gap-8 bg-cream/80 p-8 sm:p-12 lg:flex-row">
          <div className="max-w-xl">
            <p className="section-kicker">Literary Dispatch</p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-navy">
              Receive curated reading lists &amp; library arrivals
            </h2>
            <p className="mt-2 text-sm text-slate">
              A biweekly note on new acquisitions, author talks, and seasonal bookstore offers.
            </p>
          </div>
          <form onSubmit={handleSubscribe} className="flex w-full max-w-md flex-col gap-2.5 sm:flex-row">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-field flex-1"
            />
            <button type="submit" disabled={subscribing} className="btn-primary shrink-0">
              {subscribing ? 'Joining...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
