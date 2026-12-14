import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MapPin, Plus, CreditCard, Truck, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatCurrency, getErrorMessage, resolveAssetUrl } from '../../utils/formatters';

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

export default function CheckoutPage() {
  const { user } = useAuth();
  const { cart, refreshStoreState, applyCoupon } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  const buyNowItem = location.state?.buyNowItem || null;

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [razorpayConfigured, setRazorpayConfigured] = useState(false);
  const [couponInput, setCouponInput] = useState(cart.couponCode || '');
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);

  const [newAddress, setNewAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    label: 'Home',
    isDefault: true,
  });

  useEffect(() => {
    const loadCheckout = async () => {
      try {
        const [addrRes, payCfgRes] = await Promise.all([
          api.get('/addresses'),
          api.get('/payments/config'),
        ]);
        const list = addrRes.data.addresses || [];
        setAddresses(list);
        const def = list.find((a) => a.isDefault) || list[0];
        if (def) setSelectedAddressId(def._id);
        else setShowAddAddress(true);
        setRazorpayConfigured(Boolean(payCfgRes.data.razorpayConfigured));
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    loadCheckout();
  }, []);

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/addresses', newAddress);
      setAddresses((prev) => [data.address, ...prev]);
      setSelectedAddressId(data.address._id);
      setShowAddAddress(false);
      toast.success('Delivery address saved');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  // Compute summary locally for Buy Now preview or use server-computed cart
  const summary = buyNowItem
    ? (() => {
        const unit = Number(
          (
            buyNowItem.book.price *
            (1 - (buyNowItem.book.discountPercent || 0) / 100)
          ).toFixed(2)
        );
        const subtotal = Number((unit * buyNowItem.quantity).toFixed(2));
        const shippingFee = subtotal >= 799 ? 0 : 60;
        return {
          items: [
            {
              book: buyNowItem.book,
              quantity: buyNowItem.quantity,
              lineTotal: subtotal,
            },
          ],
          subtotal,
          discountAmount: 0,
          shippingFee,
          totalAmount: Number((subtotal + shippingFee).toFixed(2)),
        };
      })()
    : cart;

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      toast.error('Please select or add a delivery address.');
      return;
    }
    if (summary.items.length === 0) {
      toast.error('No items to checkout.');
      return;
    }

    setPlacing(true);
    const payload = {
      addressId: selectedAddressId,
      couponCode: couponInput || cart.couponCode || '',
      ...(buyNowItem
        ? { buyNowItem: { bookId: buyNowItem.bookId, quantity: buyNowItem.quantity } }
        : {}),
    };

    try {
      if (paymentMethod === 'cod') {
        const { data } = await api.post('/orders', { ...payload, paymentMethod: 'cod' });
        await refreshStoreState();
        toast.success(`Order ${data.order.orderNumber} confirmed!`);
        navigate(`/orders/${data.order._id}/tracking`);
      } else {
        const scriptLoaded = await loadRazorpayScript();
        if (!scriptLoaded) {
          toast.error('Could not load Razorpay SDK. Check your connection.');
          setPlacing(false);
          return;
        }

        const { data: rpInit } = await api.post('/payments/razorpay/create-order', payload);
        const options = {
          key: rpInit.keyId,
          amount: rpInit.razorpayOrder.amount,
          currency: rpInit.razorpayOrder.currency,
          name: 'BookNest',
          description: 'Bookstore Order Payment',
          order_id: rpInit.razorpayOrder.id,
          prefill: {
            name: user?.name,
            email: user?.email,
            contact: user?.phone,
          },
          theme: { color: '#14213D' },
          handler: async (response) => {
            try {
              const { data: verified } = await api.post('/payments/razorpay/verify', {
                ...payload,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });
              await refreshStoreState();
              toast.success('Payment verified and order confirmed!');
              navigate(`/orders/${verified.order._id}/tracking`);
            } catch (err) {
              toast.error(getErrorMessage(err));
            }
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setPlacing(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Preparing checkout..." />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-beige pb-5">
        <p className="section-kicker">Bookstore Checkout</p>
        <h1 className="mt-1 font-serif text-4xl font-bold text-navy">Complete Your Order</h1>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left: Shipping Address & Payment Method */}
        <div className="space-y-6 lg:col-span-7">
          {/* Address Section */}
          <div className="card-surface p-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-navy">
                <MapPin className="h-5 w-5 text-terracotta" /> Delivery Address
              </h2>
              <button
                type="button"
                onClick={() => setShowAddAddress((v) => !v)}
                className="btn-outline px-3 py-1.5 text-xs"
              >
                <Plus className="h-3.5 w-3.5" /> Add New
              </button>
            </div>

            {addresses.length > 0 && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {addresses.map((addr) => (
                  <label
                    key={addr._id}
                    className={`cursor-pointer rounded-lg border p-4 transition-colors ${
                      selectedAddressId === addr._id
                        ? 'border-navy bg-cream/60'
                        : 'border-beige hover:border-sand'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-terracotta">
                        {addr.label}
                      </span>
                      <input
                        type="radio"
                        name="address"
                        checked={selectedAddressId === addr._id}
                        onChange={() => setSelectedAddressId(addr._id)}
                      />
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-navy">{addr.fullName}</p>
                    <p className="mt-0.5 text-xs text-slate">
                      {addr.line1}
                      {addr.line2 ? `, ${addr.line2}` : ''}, {addr.city}, {addr.state}{' '}
                      {addr.postalCode}
                    </p>
                    <p className="mt-1 text-xs text-slate">Phone: {addr.phone}</p>
                  </label>
                ))}
              </div>
            )}

            {showAddAddress && (
              <form
                onSubmit={handleSaveAddress}
                className="mt-5 grid gap-3 border-t border-beige pt-5 sm:grid-cols-2"
              >
                <input
                  type="text"
                  required
                  placeholder="Recipient Full Name"
                  value={newAddress.fullName}
                  onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                  className="input-field"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone Number"
                  value={newAddress.phone}
                  onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                  className="input-field"
                />
                <input
                  type="text"
                  required
                  placeholder="Street Address Line 1"
                  value={newAddress.line1}
                  onChange={(e) => setNewAddress({ ...newAddress, line1: e.target.value })}
                  className="input-field sm:col-span-2"
                />
                <input
                  type="text"
                  placeholder="Apartment, Landmark (Optional)"
                  value={newAddress.line2}
                  onChange={(e) => setNewAddress({ ...newAddress, line2: e.target.value })}
                  className="input-field sm:col-span-2"
                />
                <input
                  type="text"
                  required
                  placeholder="City"
                  value={newAddress.city}
                  onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                  className="input-field"
                />
                <input
                  type="text"
                  required
                  placeholder="State"
                  value={newAddress.state}
                  onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                  className="input-field"
                />
                <input
                  type="text"
                  required
                  placeholder="Postal Code"
                  value={newAddress.postalCode}
                  onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })}
                  className="input-field"
                />
                <select
                  value={newAddress.label}
                  onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                  className="input-field"
                >
                  <option value="Home">Home</option>
                  <option value="Work">Work</option>
                  <option value="Other">Other</option>
                </select>
                <div className="sm:col-span-2 flex justify-end">
                  <button type="submit" className="btn-secondary">
                    Save Address
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Payment Method */}
          <div className="card-surface p-6">
            <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-navy">
              <CreditCard className="h-5 w-5 text-terracotta" /> Payment Method
            </h2>

            <div className="mt-4 space-y-3">
              <label
                className={`flex cursor-pointer items-center justify-between rounded-lg border p-4 ${
                  paymentMethod === 'cod' ? 'border-navy bg-cream/60' : 'border-beige'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Truck className="h-5 w-5 text-navy" />
                  <div>
                    <p className="text-sm font-semibold text-navy">Cash on Delivery (COD)</p>
                    <p className="text-xs text-slate">Pay upon doorstep delivery</p>
                  </div>
                </div>
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                />
              </label>

              <label
                className={`flex cursor-pointer items-center justify-between rounded-lg border p-4 ${
                  paymentMethod === 'razorpay' ? 'border-navy bg-cream/60' : 'border-beige'
                }`}
              >
                <div className="flex items-center gap-3">
                  <CreditCard className="h-5 w-5 text-navy" />
                  <div>
                    <p className="text-sm font-semibold text-navy">
                      Razorpay Online Payment (Cards / UPI / Netbanking)
                    </p>
                    <p className="text-xs text-slate">
                      {razorpayConfigured
                        ? 'Cryptographically verified on backend'
                        : 'Requires RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in server/.env'}
                    </p>
                  </div>
                </div>
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'razorpay'}
                  onChange={() => setPaymentMethod('razorpay')}
                />
              </label>

              {paymentMethod === 'razorpay' && !razorpayConfigured && (
                <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Razorpay credentials are not currently set in <code>server/.env</code>. Add your keys to test live Razorpay checkout, or select Cash on Delivery.
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Order Items & Totals */}
        <div className="lg:col-span-5">
          <div className="card-surface space-y-5 p-6">
            <h2 className="font-serif text-2xl font-bold text-navy">Review Items</h2>

            <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
              {summary.items.map(({ book, quantity, lineTotal }) => (
                <div key={book._id} className="flex items-center gap-3 border-b border-beige pb-3">
                  <img
                    src={resolveAssetUrl(book.coverImage)}
                    alt={book.title}
                    className="h-16 w-12 rounded-sm object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-semibold text-navy">{book.title}</p>
                    <p className="text-xs text-slate">Qty: {quantity}</p>
                  </div>
                  <span className="text-sm font-semibold text-navy">
                    {formatCurrency(lineTotal)}
                  </span>
                </div>
              ))}
            </div>

            {!buyNowItem && (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Coupon code (e.g. READ15)"
                  className="input-field flex-1 uppercase"
                />
                <button
                  type="button"
                  onClick={() => applyCoupon(couponInput)}
                  className="btn-secondary px-4"
                >
                  Apply
                </button>
              </div>
            )}

            <div className="space-y-2 border-t border-beige pt-4 text-sm">
              <div className="flex justify-between text-slate">
                <span>Subtotal</span>
                <span className="text-navy font-medium">{formatCurrency(summary.subtotal)}</span>
              </div>
              {summary.discountAmount > 0 && (
                <div className="flex justify-between text-sage">
                  <span>Discount</span>
                  <span>-{formatCurrency(summary.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate">
                <span>Shipping</span>
                <span className="text-navy font-medium">
                  {summary.shippingFee === 0 ? 'FREE' : formatCurrency(summary.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-beige pt-3 text-lg font-bold text-navy">
                <span>Total Payable</span>
                <span>{formatCurrency(summary.totalAmount)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={placing || summary.items.length === 0}
              onClick={handlePlaceOrder}
              className="btn-primary w-full py-3"
            >
              {placing
                ? 'Processing...'
                : paymentMethod === 'razorpay'
                ? `Pay ${formatCurrency(summary.totalAmount)} with Razorpay`
                : `Confirm COD Order (${formatCurrency(summary.totalAmount)})`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
