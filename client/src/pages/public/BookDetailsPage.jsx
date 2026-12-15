import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ShoppingBag,
  Zap,
  Heart,
  Library,
  Bookmark,
  Star,
  BookOpen,
  Calendar,
  Building2,
  Globe,
  Hash,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import BookCard from '../../components/BookCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatCurrency, formatDate, getErrorMessage, resolveAssetUrl } from '../../utils/formatters';

export default function BookDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart, toggleWishlist, wishlistIds } = useCart();

  const [book, setBook] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);

  const [borrowNote, setBorrowNote] = useState('');
  const [borrowDays, setBorrowDays] = useState(14);
  const [submittingBorrow, setSubmittingBorrow] = useState(false);

  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadBook = async () => {
    setLoading(true);
    try {
      const [bookRes, revRes] = await Promise.all([
        api.get(`/books/${id}`),
        api.get(`/reviews/book/${id}`).catch(() => ({ data: { reviews: [] } })),
      ]);
      setBook(bookRes.data.book);
      setRelated(bookRes.data.relatedBooks || []);
      setReviews(revRes.data.reviews || []);
    } catch {
      setBook(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBook();
    window.scrollTo(0, 0);
  }, [id]);

  if (loading) return <LoadingSpinner fullScreen label="Fetching edition details..." />;
  if (!book) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-bold text-navy">Book Not Found</h1>
        <p className="mt-2 text-sm text-slate">This edition may have been removed from the catalog.</p>
        <Link to="/books" className="btn-primary mt-6">
          Return to Catalog
        </Link>
      </div>
    );
  }

  const effectivePrice =
    book.effectivePrice ?? Number((book.price * (1 - (book.discountPercent || 0) / 100)).toFixed(2));
  const isSaved = wishlistIds.has(book._id);

  const handleBuyNow = () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to proceed to checkout.');
      navigate('/login');
      return;
    }
    navigate('/checkout', {
      state: {
        buyNowItem: {
          bookId: book._id,
          quantity: qty,
          book,
        },
      },
    });
  };

  const handleBorrowRequest = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please sign in with your library account to borrow books.');
      navigate('/login');
      return;
    }
    setSubmittingBorrow(true);
    try {
      const { data } = await api.post('/borrow/request', {
        bookId: book._id,
        requestedDays: borrowDays,
        requestNote: borrowNote,
      });
      toast.success(data.message);
      setBorrowNote('');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmittingBorrow(false);
    }
  };

  const handleReserve = async () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to reserve a library copy.');
      navigate('/login');
      return;
    }
    setSubmittingBorrow(true);
    try {
      const { data } = await api.post('/reservations', { bookId: book._id });
      toast.success(data.message);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmittingBorrow(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please sign in to post a review.');
      return;
    }
    setSubmittingReview(true);
    try {
      await api.post(`/reviews/book/${book._id}`, reviewForm);
      toast.success('Review published!');
      setReviewForm({ rating: 5, title: '', comment: '' });
      loadBook();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav className="mb-8 flex items-center gap-2 text-xs font-medium text-slate">
        <Link to="/" className="hover:text-navy">Home</Link>
        <span>/</span>
        <Link to="/books" className="hover:text-navy">Catalog</Link>
        {book.category && (
          <>
            <span>/</span>
            <Link to={`/books?category=${book.category.slug}`} className="hover:text-navy">
              {book.category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="truncate font-semibold text-navy">{book.title}</span>
      </nav>

      <div className="grid gap-12 lg:grid-cols-12">
        {/* Studio Cover Stage */}
        <div className="lg:col-span-5">
          <div className="sticky top-28 flex items-center justify-center rounded-3xl border border-beige bg-gradient-to-b from-cream to-beige/60 p-10 shadow-soft">
            <div className="book-spine-frame w-full max-w-[300px]">
              <img
                src={resolveAssetUrl(book.coverImage)}
                alt={book.title}
                className="aspect-[3/4] w-full rounded-[5px] object-cover shadow-elevated"
              />
            </div>
          </div>
        </div>

        {/* Details & Dual Purchase / Library Cards */}
        <div className="lg:col-span-7 space-y-7">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-full bg-cream px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-terracotta">
                {book.category?.name}
              </span>
              <span className="rounded-full border border-beige bg-white px-3 py-1 text-xs font-semibold text-navy">
                {book.format}
              </span>
              {book.ratingCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-navy">
                  <Star className="h-3.5 w-3.5 fill-amberwarm text-amberwarm" />
                  {book.ratingAverage?.toFixed(1)} · {book.ratingCount} reviews
                </span>
              )}
            </div>

            <h1 className="mt-4 font-serif text-4xl font-bold leading-tight text-navy sm:text-5xl">
              {book.title}
            </h1>
            <p className="mt-2 text-base text-slate">
              by <span className="font-bold text-navy">{book.author?.name}</span>
            </p>
          </div>

          <p className="text-base leading-relaxed text-charcoal/90">{book.description}</p>

          {/* Dual Cards */}
          <div className="grid gap-5 md:grid-cols-2">
            {/* Storefront Purchase Box */}
            <div className="card-surface flex flex-col justify-between border-t-4 border-t-navy p-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-terracotta">
                  Buy Retail Edition
                </p>
                <div className="mt-2.5 flex items-baseline gap-2.5">
                  <span className="font-serif text-4xl font-bold text-navy">
                    {formatCurrency(effectivePrice)}
                  </span>
                  {book.discountPercent > 0 && (
                    <>
                      <span className="text-sm text-slate line-through">
                        {formatCurrency(book.price)}
                      </span>
                      <span className="rounded-full bg-terracotta/10 px-2.5 py-0.5 text-xs font-bold text-terracotta">
                        Save {book.discountPercent}%
                      </span>
                    </>
                  )}
                </div>
                <p className="mt-2 text-xs font-medium text-slate">
                  {book.storeStock > 0 ? (
                    <span className="text-sage font-semibold">
                      ● {book.storeStock} new copies ready to ship
                    </span>
                  ) : (
                    <span className="text-terracotta font-semibold">Currently out of store stock</span>
                  )}
                </p>
              </div>

              <div className="mt-6 space-y-2.5">
                {book.storeStock > 0 && (
                  <div className="flex items-center gap-3">
                    <label className="text-xs font-semibold text-slate">Quantity</label>
                    <input
                      type="number"
                      min="1"
                      max={book.storeStock}
                      value={qty}
                      onChange={(e) =>
                        setQty(Math.max(1, Math.min(book.storeStock, Number(e.target.value) || 1)))
                      }
                      className="input-field w-20 py-1.5 text-center font-semibold"
                    />
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={book.storeStock < 1}
                    onClick={() => addToCart(book._id, qty)}
                    className="btn-primary flex-1"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Add to Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(book._id)}
                    className={`btn-outline px-3.5 ${
                      isSaved ? 'border-terracotta bg-rose-50 text-terracotta' : ''
                    }`}
                    title="Save to Wishlist"
                  >
                    <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                  </button>
                </div>

                {book.storeStock > 0 && (
                  <button type="button" onClick={handleBuyNow} className="btn-secondary w-full">
                    <Zap className="h-4 w-4 text-terracotta" /> Instant Buy Now
                  </button>
                )}
              </div>
            </div>

            {/* Physical Library Box */}
            <div className="card-surface flex flex-col justify-between border-t-4 border-t-sage bg-cream/40 p-6">
              <div>
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-sage">
                    Lending Library Copy
                  </p>
                  <Library className="h-4 w-4 text-sage" />
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-beige bg-white p-3 text-center">
                  <div>
                    <span className="block text-lg font-bold text-navy">{book.libraryTotalCopies}</span>
                    <span className="text-[10px] font-semibold uppercase text-slate">Total</span>
                  </div>
                  <div>
                    <span className="block text-lg font-bold text-sage">{book.libraryAvailableCopies}</span>
                    <span className="text-[10px] font-semibold uppercase text-slate">Available</span>
                  </div>
                  <div>
                    <span className="block text-lg font-bold text-amberwarm">{book.libraryBorrowedCopies}</span>
                    <span className="text-[10px] font-semibold uppercase text-slate">Borrowed</span>
                  </div>
                </div>

                <p className="mt-3 flex items-center gap-1.5 text-xs text-slate">
                  <MapPin className="h-3.5 w-3.5 text-terracotta" />
                  Shelf: <span className="font-semibold text-navy">{book.shelfLocation}</span>
                </p>
              </div>

              {book.libraryTotalCopies === 0 ? (
                <p className="mt-4 text-xs text-slate">
                  No physical lending copies held in the reading room.
                </p>
              ) : book.libraryAvailableCopies > 0 ? (
                <form onSubmit={handleBorrowRequest} className="mt-5 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold text-slate shrink-0">Loan Term:</label>
                    <select
                      value={borrowDays}
                      onChange={(e) => setBorrowDays(Number(e.target.value))}
                      className="input-field py-1.5 text-xs"
                    >
                      <option value={7}>7 Days</option>
                      <option value={14}>14 Days (Standard)</option>
                      <option value={21}>21 Days</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    value={borrowNote}
                    onChange={(e) => setBorrowNote(e.target.value)}
                    placeholder="Pickup note for librarian (optional)"
                    className="input-field py-1.5 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={submittingBorrow}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-sage px-5 py-2.5 text-sm font-semibold text-ivory shadow-sm transition-all hover:bg-sage/90 disabled:opacity-50"
                  >
                    <Library className="h-4 w-4" />
                    {submittingBorrow ? 'Submitting...' : 'Request to Borrow'}
                  </button>
                </form>
              ) : (
                <div className="mt-5 space-y-2.5">
                  <p className="text-xs font-semibold text-amberwarm">
                    All library copies are currently checked out.
                  </p>
                  <button
                    type="button"
                    disabled={submittingBorrow}
                    onClick={handleReserve}
                    className="btn-outline w-full"
                  >
                    <Bookmark className="h-4 w-4" />
                    {submittingBorrow ? 'Reserving...' : 'Join Waiting List'}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Metadata Strip */}
          <div className="grid grid-cols-2 gap-4 rounded-2xl border border-beige bg-white p-6 sm:grid-cols-3">
            {[
              [Hash, 'ISBN', book.isbn],
              [Building2, 'Publisher', book.publisher?.name],
              [Calendar, 'Published', formatDate(book.publicationDate)],
              [BookOpen, 'Length', `${book.pages} pages`],
              [Globe, 'Language', book.language],
              [CheckCircle2, 'Binding', book.format],
            ].map(([Icon, lbl, val]) => (
              <div key={lbl} className="flex items-start gap-2.5">
                <Icon className="mt-0.5 h-4 w-4 text-terracotta shrink-0" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate">{lbl}</p>
                  <p className="text-xs font-bold text-navy">{val}</p>
                </div>
              </div>
            ))}
          </div>

          {book.author?.bio && (
            <div className="rounded-2xl border border-beige bg-cream/55 p-6">
              <p className="section-kicker">About the Author</p>
              <h3 className="mt-1 font-serif text-2xl font-bold text-navy">
                {book.author.name}
                {book.author.nationality && (
                  <span className="ml-2 font-sans text-xs font-medium text-slate">
                    · {book.author.nationality}
                  </span>
                )}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate">{book.author.bio}</p>
            </div>
          )}
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-20 border-t border-beige pt-14">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="section-kicker">Reader Critique</p>
            <h2 className="mt-1.5 font-serif text-3xl font-bold text-navy">Write a Review</h2>
            <p className="mt-1 text-sm text-slate">
              Share your notes on this edition with fellow readers and library members.
            </p>

            <form onSubmit={handleReviewSubmit} className="card-surface mt-5 space-y-4 p-6">
              <div>
                <label className="mb-1 block text-xs font-bold text-navy">Rating</label>
                <select
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                  className="input-field"
                >
                  <option value={5}>5 Stars — Exceptional</option>
                  <option value={4}>4 Stars — Recommended</option>
                  <option value={3}>3 Stars — Good</option>
                  <option value={2}>2 Stars — Fair</option>
                  <option value={1}>1 Star — Disappointing</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-navy">Headline</label>
                <input
                  type="text"
                  value={reviewForm.title}
                  onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                  placeholder="Summarize your impression"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-navy">Review</label>
                <textarea
                  rows={4}
                  required
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  placeholder="Write your review..."
                  className="input-field"
                />
              </div>
              <button type="submit" disabled={submittingReview} className="btn-primary w-full">
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7">
            <h3 className="font-serif text-3xl font-bold text-navy">
              Reader Reviews ({reviews.length})
            </h3>
            {reviews.length === 0 ? (
              <p className="mt-4 text-sm text-slate">
                No reviews yet. Be the first reader to review this edition.
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                {reviews.map((rev) => (
                  <div key={rev._id} className="card-surface p-6">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-cream text-xs font-bold text-navy">
                          {(rev.user?.name || 'R').charAt(0)}
                        </div>
                        <span className="text-sm font-bold text-navy">
                          {rev.user?.name || 'Reader'}
                        </span>
                        {rev.isVerifiedPurchase && (
                          <span className="rounded-full bg-sage/10 px-2.5 py-0.5 text-[10px] font-bold text-sage">
                            Verified Buyer
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-slate">{formatDate(rev.createdAt)}</span>
                    </div>
                    <div className="mt-2.5 flex items-center gap-1">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="h-3.5 w-3.5 fill-amberwarm text-amberwarm" />
                      ))}
                    </div>
                    {rev.title && (
                      <h4 className="mt-2 font-serif text-xl font-bold text-navy">{rev.title}</h4>
                    )}
                    <p className="mt-1.5 text-sm leading-relaxed text-slate">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-20 border-t border-beige pt-14">
          <h2 className="mb-8 font-serif text-3xl font-bold text-navy">Related Editions</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((b) => (
              <BookCard key={b._id} book={b} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
