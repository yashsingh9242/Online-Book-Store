import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star, BookCopy } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency, resolveAssetUrl } from '../utils/formatters';

export default function BookCard({ book }) {
  const { addToCart, toggleWishlist, wishlistIds } = useCart();
  const isSaved = wishlistIds.has(book._id);
  const hasDiscount = (book.discountPercent || 0) > 0;
  const effectivePrice =
    book.effectivePrice ?? Number((book.price * (1 - (book.discountPercent || 0) / 100)).toFixed(2));

  return (
    <article className="group card-surface flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card">
      <div className="relative aspect-[3/4] overflow-hidden bg-cream p-4">
        <Link to={`/books/${book._id}`} className="block h-full w-full">
          <img
            src={resolveAssetUrl(book.coverImage)}
            alt={book.title}
            className="h-full w-full rounded-sm object-cover shadow-md transition-transform duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />
        </Link>

        {hasDiscount && (
          <span className="absolute left-3 top-3 rounded-sm bg-terracotta px-2 py-0.5 text-[11px] font-semibold tracking-wide text-ivory">
            -{book.discountPercent}%
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(book._id)}
          aria-label="Toggle wishlist"
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
            isSaved
              ? 'border-terracotta bg-terracotta text-ivory'
              : 'border-beige bg-white/95 text-navy hover:border-navy'
          }`}
        >
          <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] font-medium uppercase tracking-wider text-slate">
          <span className="truncate">{book.category?.name || 'Edition'}</span>
          {book.ratingCount > 0 && (
            <span className="inline-flex items-center gap-1 text-navy">
              <Star className="h-3 w-3 fill-amberwarm text-amberwarm" />
              {book.ratingAverage?.toFixed(1)}
            </span>
          )}
        </div>

        <Link to={`/books/${book._id}`} className="mt-1.5 block">
          <h3 className="line-clamp-2 font-serif text-lg font-semibold leading-snug text-navy transition-colors group-hover:text-terracotta">
            {book.title}
          </h3>
        </Link>
        <p className="mt-0.5 truncate text-xs text-slate">
          by {book.author?.name || 'Unknown Author'}
        </p>

        {/* Library copy status indicator */}
        <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate">
          <BookCopy className="h-3.5 w-3.5 text-navy/70" />
          {book.libraryAvailableCopies > 0 ? (
            <span className="text-sage font-medium">
              {book.libraryAvailableCopies} library {book.libraryAvailableCopies === 1 ? 'copy' : 'copies'} free
            </span>
          ) : book.libraryTotalCopies > 0 ? (
            <span className="text-amberwarm font-medium">Library waitlisted</span>
          ) : (
            <span>Store edition only</span>
          )}
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 pt-4 border-t border-beige/70">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-base font-bold text-navy">
                {formatCurrency(effectivePrice)}
              </span>
              {hasDiscount && (
                <span className="text-xs text-slate line-through">
                  {formatCurrency(book.price)}
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate">
              {book.storeStock > 0 ? `${book.storeStock} in store` : 'Out of store stock'}
            </p>
          </div>

          <button
            type="button"
            disabled={book.storeStock < 1}
            onClick={() => addToCart(book._id, 1)}
            className="inline-flex items-center gap-1.5 rounded-md bg-navy px-3 py-2 text-xs font-medium text-ivory transition-colors hover:bg-navy-light disabled:cursor-not-allowed disabled:bg-beige disabled:text-slate"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {book.storeStock > 0 ? 'Add' : 'Sold Out'}
          </button>
        </div>
      </div>
    </article>
  );
}
