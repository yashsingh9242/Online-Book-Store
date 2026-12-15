import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Minus, Plus, ShoppingBag, Ticket, ArrowRight, Truck } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import EmptyState from '../../components/EmptyState';
import { formatCurrency, resolveAssetUrl } from '../../utils/formatters';

export default function CartPage() {
  const navigate = useNavigate();
  const { cart, cartLoading, updateCartQuantity, removeFromCart, applyCoupon } = useCart();
  const [couponInput, setCouponInput] = useState(cart.couponCode || '');

  const handleCouponSubmit = async (e) => {
    e.preventDefault();
    await applyCoupon(couponInput.trim());
  };

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
        <EmptyState
          icon={ShoppingBag}
          title="Your Shopping Bag is Empty"
          description="Discover curated hardcovers, paperbacks, and special bookstore editions."
          actionLabel="Browse Books Catalog"
          actionTo="/books"
        />
      </div>
    );
  }

  const threshold = cart.freeShippingThreshold || 799;
  const discountedSubtotal = Math.max(0, cart.subtotal - cart.discountAmount);
  const progress = Math.min(100, Math.round((discountedSubtotal / threshold) * 100));
  const remaining = Math.max(0, threshold - discountedSubtotal);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-beige pb-6">
        <p className="section-kicker">Online Bookstore</p>
        <h1 className="mt-1.5 font-serif text-4xl font-bold text-navy">Shopping Bag</h1>
      </div>

      {/* Free Shipping Progress */}
      <div className="mt-6 rounded-2xl border border-beige bg-cream/65 p-4 sm:px-6">
        <div className="flex items-center justify-between text-xs font-semibold text-navy">
          <span className="inline-flex items-center gap-2">
            <Truck className="h-4 w-4 text-sage" />
            {remaining === 0
              ? 'You unlocked complimentary delivery!'
              : `Add ${formatCurrency(remaining)} more for complimentary delivery`}
          </span>
          <span>{progress}%</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-beige">
          <div
            className="h-full rounded-full bg-sage transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Items */}
        <div className="space-y-4 lg:col-span-8">
          {cart.items.map(({ book, quantity, lineTotal }) => (
            <div
              key={book._id}
              className="card-surface flex flex-col gap-4 p-5 transition-shadow hover:shadow-card sm:flex-row sm:items-center"
            >
              <Link to={`/books/${book._id}`} className="book-spine-frame shrink-0">
                <img
                  src={resolveAssetUrl(book.coverImage)}
                  alt={book.title}
                  className="h-32 w-24 rounded-[4px] object-cover shadow-book"
                />
              </Link>

              <div className="flex-1 min-w-0">
                <Link
                  to={`/books/${book._id}`}
                  className="font-serif text-2xl font-bold text-navy hover:text-terracotta"
                >
                  {book.title}
                </Link>
                <p className="mt-0.5 text-xs font-medium text-slate">
                  {book.author?.name} · ISBN {book.isbn}
                </p>
                <div className="mt-2.5 flex items-baseline gap-2">
                  <span className="text-base font-bold text-navy">
                    {formatCurrency(book.effectivePrice)}
                  </span>
                  {book.discountPercent > 0 && (
                    <span className="text-xs text-slate line-through">
                      {formatCurrency(book.price)}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="flex items-center rounded-lg border border-sand bg-cream/60">
                  <button
                    type="button"
                    disabled={cartLoading || quantity <= 1}
                    onClick={() => updateCartQuantity(book._id, quantity - 1)}
                    className="p-2 text-navy hover:bg-beige disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-9 text-center text-sm font-bold text-navy">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={cartLoading || quantity >= book.storeStock}
                    onClick={() => updateCartQuantity(book._id, quantity + 1)}
                    className="p-2 text-navy hover:bg-beige disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="w-24 text-right text-base font-bold text-navy">
                  {formatCurrency(lineTotal)}
                </div>

                <button
                  type="button"
                  disabled={cartLoading}
                  onClick={() => removeFromCart(book._id)}
                  className="rounded-lg p-2 text-slate transition-colors hover:bg-rose-50 hover:text-terracotta"
                  title="Remove item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:col-span-4">
          <div className="card-surface sticky top-28 space-y-5 p-6">
            <h2 className="font-serif text-2xl font-bold text-navy">Order Summary</h2>

            <form onSubmit={handleCouponSubmit} className="space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-bold text-navy">
                <Ticket className="h-3.5 w-3.5 text-terracotta" /> Promo Code
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="READ15"
                  className="input-field flex-1 uppercase"
                />
                <button type="submit" disabled={cartLoading} className="btn-secondary px-4">
                  Apply
                </button>
              </div>
              {cart.couponCode && (
                <div className="flex items-center justify-between text-xs font-semibold text-sage">
                  <span>Applied: {cart.couponCode}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setCouponInput('');
                      applyCoupon('');
                    }}
                    className="text-terracotta hover:underline"
                  >
                    Remove
                  </button>
                </div>
              )}
            </form>

            <div className="space-y-2.5 border-t border-beige pt-4 text-sm">
              <div className="flex justify-between text-slate">
                <span>Subtotal</span>
                <span className="font-semibold text-navy">{formatCurrency(cart.subtotal)}</span>
              </div>
              {cart.discountAmount > 0 && (
                <div className="flex justify-between font-medium text-sage">
                  <span>Coupon Discount</span>
                  <span>-{formatCurrency(cart.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate">
                <span>Shipping</span>
                <span className="font-semibold text-navy">
                  {cart.shippingFee === 0 ? 'FREE' : formatCurrency(cart.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-beige pt-3 text-lg font-bold text-navy">
                <span>Total</span>
                <span>{formatCurrency(cart.totalAmount)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="btn-primary w-full py-3"
            >
              Proceed to Checkout <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
