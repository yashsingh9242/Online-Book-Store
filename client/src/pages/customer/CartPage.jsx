import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Minus, Plus, ShoppingBag, Ticket, ArrowRight } from 'lucide-react';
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-beige pb-5">
        <p className="section-kicker">Online Bookstore</p>
        <h1 className="mt-1 font-serif text-4xl font-bold text-navy">Shopping Bag</h1>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Items */}
        <div className="space-y-4 lg:col-span-8">
          {cart.items.map(({ book, quantity, lineTotal }) => (
            <div
              key={book._id}
              className="card-surface flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
            >
              <Link to={`/books/${book._id}`} className="shrink-0">
                <img
                  src={resolveAssetUrl(book.coverImage)}
                  alt={book.title}
                  className="h-28 w-20 rounded-sm object-cover shadow-sm"
                />
              </Link>

              <div className="flex-1 min-w-0">
                <Link
                  to={`/books/${book._id}`}
                  className="font-serif text-xl font-semibold text-navy hover:text-terracotta"
                >
                  {book.title}
                </Link>
                <p className="text-xs text-slate">
                  {book.author?.name} · ISBN {book.isbn}
                </p>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-sm font-bold text-navy">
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
                <div className="flex items-center rounded-md border border-sand bg-cream/50">
                  <button
                    type="button"
                    disabled={cartLoading || quantity <= 1}
                    onClick={() => updateCartQuantity(book._id, quantity - 1)}
                    className="p-2 text-navy hover:bg-beige disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-9 text-center text-sm font-semibold text-navy">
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

                <div className="w-24 text-right font-semibold text-navy">
                  {formatCurrency(lineTotal)}
                </div>

                <button
                  type="button"
                  disabled={cartLoading}
                  onClick={() => removeFromCart(book._id)}
                  className="rounded-md p-2 text-slate hover:bg-rose-50 hover:text-terracotta"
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
          <div className="card-surface space-y-5 p-6">
            <h2 className="font-serif text-2xl font-bold text-navy">Order Summary</h2>

            <form onSubmit={handleCouponSubmit} className="space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-navy">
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
                <div className="flex items-center justify-between text-xs text-sage">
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
                <span className="font-medium text-navy">{formatCurrency(cart.subtotal)}</span>
              </div>
              {cart.discountAmount > 0 && (
                <div className="flex justify-between text-sage">
                  <span>Coupon Discount</span>
                  <span>-{formatCurrency(cart.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate">
                <span>Shipping</span>
                <span className="font-medium text-navy">
                  {cart.shippingFee === 0 ? 'FREE' : formatCurrency(cart.shippingFee)}
                </span>
              </div>
              {cart.shippingFee > 0 && (
                <p className="text-xs text-slate">
                  Add {formatCurrency(Math.max(0, (cart.freeShippingThreshold || 799) - (cart.subtotal - cart.discountAmount)))} more for complimentary shipping.
                </p>
              )}
              <div className="flex justify-between border-t border-beige pt-3 text-base font-bold text-navy">
                <span>Total</span>
                <span>{formatCurrency(cart.totalAmount)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="btn-primary w-full"
            >
              Proceed to Checkout <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
