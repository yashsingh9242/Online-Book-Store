import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star, BookCopy, Eye } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency, resolveAssetUrl } from '../utils/formatters';

export default function BookCard({ book }) {
  const { addToCart, toggleWishlist, wishlistIds } = useCart();
  const isSaved = wishlistIds.has(book._id);
  const hasDiscount = (book.discountPercent || 0) > 0;
  const effectivePrice =
    book.effectivePrice ?? Number((book.price * (1 - (book.discountPercent || 0) / 100)).toFixed(2));

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-beige/90 bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-sand hover:shadow-card">
      {/* Studio Book Showcase Stage */}
      <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden bg-gradient-to-b from-cream/90 to-beige/55 p-6">
        <Link
          to={`/books/${book._id}`}
          className="book-spine-frame relative block h-full w-[76%] transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:scale-[1.03]"
        >
          <img
            src={resolveAssetUrl(book.coverImage)}
            alt={book.title}
            className="h-full w-full rounded-[4px] object-cover shadow-book"
            loading="lazy"
          />
        </Link>

        {/* Top-left Discount / Status Pill */}
        <div className="absolute left-3.5 top-3.5 flex flex-col gap-1.5">
          {hasDiscount && (
            <span className="rounded-full bg-terracotta px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-ivory shadow-sm">
              -{book.discountPercent}% OFF
            </span>
          )}
          {!hasDiscount && book.isBestSeller && (
            <span className="rounded-full bg-navy px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold shadow-sm">
              Bestseller
            </span>
          )}
        </div>

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={() => toggleWishlist(book._id)}
          aria-label="Toggle wishlist"
          className={`absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full border shadow-sm transition-all duration-200 ${
            isSaved
              ? 'border-terracotta bg-terracotta text-ivory scale-105'
              : 'border-white/80 bg-white/95 text-navy hover:border-navy hover:scale-105'
          }`}
        >
          <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>

        {/* Subtle Hover Quick-View Pill */}
        <Link
          to={`/books/${book._id}`}
          className="absolute bottom-3 left-1/2 flex -translate-x-1/2 translate-y-3 items-center gap-1.5 rounded-full bg-navy/95 px-3.5 py-1.5 text-[11px] font-semibold text-ivory opacity-0 shadow-md backdrop-blur-sm transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100"
        >
          <Eye className="h-3.5 w-3.5 text-gold" /> View Edition
        </Link>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[11px] font-semibold uppercase tracking-[0.14em] text-terracotta">
            {book.category?.name || 'Edition'}
          </span>
          {book.ratingCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-cream px-2 py-0.5 text-[11px] font-bold text-navy">
              <Star className="h-3 w-3 fill-amberwarm text-amberwarm" />
              {book.ratingAverage?.toFixed(1)}
            </span>
          )}
        </div>

        <Link to={`/books/${book._id}`} className="mt-2 block">
          <h3 className="line-clamp-2 font-serif text-xl font-bold leading-snug text-navy transition-colors group-hover:text-terracotta">
            {book.title}
          </h3>
        </Link>
        <p className="mt-1 truncate text-xs font-medium text-slate">
          by {book.author?.name || 'Unknown Author'}
        </p>

        {/* Dual Library Status Pill */}
        <div className="mt-3.5">
          {book.libraryAvailableCopies > 0 ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sage/20 bg-sage/10 px-2.5 py-1 text-[11px] font-semibold text-sage">
              <BookCopy className="h-3 w-3" />
              {book.libraryAvailableCopies} library {book.libraryAvailableCopies === 1 ? 'copy' : 'copies'} free
            </span>
          ) : book.libraryTotalCopies > 0 ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amberwarm/25 bg-amberwarm/10 px-2.5 py-1 text-[11px] font-semibold text-amberwarm">
              <BookCopy className="h-3 w-3" />
              Library waitlisted
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-beige bg-cream/70 px-2.5 py-1 text-[11px] font-medium text-slate">
              Store edition only
            </span>
          )}
        </div>

        {/* Price + Action Row */}
        <div className="mt-auto flex items-end justify-between gap-2 border-t border-beige/70 pt-4 mt-4">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-navy">
                {formatCurrency(effectivePrice)}
              </span>
              {hasDiscount && (
                <span className="text-xs text-slate line-through">
                  {formatCurrency(book.price)}
                </span>
              )}
            </div>
            <p className="text-[11px] font-medium text-slate">
              {book.storeStock > 0 ? (
                <span className="inline-flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-sage" /> {book.storeStock} in store
                </span>
              ) : (
                <span className="text-terracotta">Out of store stock</span>
              )}
            </p>
          </div>

          <button
            type="button"
            disabled={book.storeStock < 1}
            onClick={() => addToCart(book._id, 1)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-navy px-3.5 py-2 text-xs font-semibold text-ivory shadow-sm transition-all hover:bg-navy-light active:scale-95 disabled:cursor-not-allowed disabled:bg-beige disabled:text-slate"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {book.storeStock > 0 ? 'Add' : 'Sold Out'}
          </button>
        </div>
      </div>
    </article>
  );
}
