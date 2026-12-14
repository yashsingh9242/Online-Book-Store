import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, XCircle, CheckCircle2, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import { formatCurrency, formatDate, getErrorMessage, resolveAssetUrl } from '../../utils/formatters';

const STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

export default function OrderTrackingPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const loadOrder = async () => {
    try {
      const { data } = await api.get(`/orders/${id}`);
      setOrder(data.order);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [id]);

  const handleCancelOrder = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    setCancelling(true);
    try {
      const { data } = await api.put(`/orders/${id}/cancel`, {
        reason: 'Cancelled by customer',
      });
      setOrder(data.order);
      toast.success('Order cancelled and store stock restored.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setCancelling(false);
    }
  };

  const handleDownloadInvoice = async () => {
    try {
      const response = await api.get(`/orders/${id}/invoice`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `BookNest-Invoice-${order.invoiceNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading tracking details..." />;
  if (!order) return null;

  const currentIdx = STEPS.indexOf(order.orderStatus);
  const canCancel = ['pending', 'confirmed'].includes(order.orderStatus);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <Link to="/orders" className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy hover:text-terracotta">
        <ArrowLeft className="h-4 w-4" /> Back to My Orders
      </Link>

      <div className="card-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-beige pb-5">
          <div>
            <p className="section-kicker">Order Tracking</p>
            <h1 className="mt-1 font-serif text-3xl font-bold text-navy">{order.orderNumber}</h1>
            <p className="mt-1 text-xs text-slate">
              Placed on {formatDate(order.createdAt)} · Tracking #:{' '}
              <span className="font-mono font-semibold text-navy">{order.trackingNumber || 'Pending'}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={order.orderStatus} />
            <StatusBadge status={order.paymentStatus} />
            <button type="button" onClick={handleDownloadInvoice} className="btn-outline px-3 py-1.5 text-xs">
              <Download className="h-3.5 w-3.5" /> PDF Invoice
            </button>
            {canCancel && (
              <button
                type="button"
                disabled={cancelling}
                onClick={handleCancelOrder}
                className="btn-danger px-3 py-1.5 text-xs"
              >
                <XCircle className="h-3.5 w-3.5" /> Cancel Order
              </button>
            )}
          </div>
        </div>

        {/* Stepper */}
        {order.orderStatus !== 'cancelled' ? (
          <div className="my-8 grid grid-cols-5 gap-2">
            {STEPS.map((step, idx) => {
              const reached = idx <= currentIdx;
              return (
                <div key={step} className="text-center">
                  <div
                    className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold ${
                      reached
                        ? 'border-navy bg-navy text-ivory'
                        : 'border-sand bg-cream text-slate'
                    }`}
                  >
                    {reached ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                  </div>
                  <p className="mt-2 text-[11px] font-medium capitalize text-navy">{step}</p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="my-6 rounded-md border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            This order was cancelled. {order.cancellationReason}
          </div>
        )}

        {/* Tracking Log */}
        <div className="border-t border-beige pt-6">
          <h3 className="flex items-center gap-2 font-serif text-xl font-bold text-navy">
            <Truck className="h-4 w-4 text-terracotta" /> Shipment Timeline
          </h3>
          <div className="mt-4 space-y-3">
            {order.trackingHistory?.map((evt, idx) => (
              <div key={idx} className="flex items-start gap-3 text-sm">
                <span className="mt-1.5 h-2 w-2 rounded-full bg-terracotta shrink-0" />
                <div>
                  <p className="font-semibold capitalize text-navy">{evt.status}</p>
                  <p className="text-xs text-slate">
                    {evt.note} · {formatDate(evt.updatedAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Items & Totals */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="card-surface p-6">
          <h3 className="font-serif text-xl font-bold text-navy">Shipping Address</h3>
          <p className="mt-3 text-sm font-semibold text-navy">{order.shippingAddress.fullName}</p>
          <p className="mt-1 text-sm text-slate">
            {order.shippingAddress.line1}
            {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}
          </p>
          <p className="text-sm text-slate">
            {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
            {order.shippingAddress.postalCode}
          </p>
          <p className="mt-1 text-xs text-slate">Phone: {order.shippingAddress.phone}</p>
        </div>

        <div className="card-surface p-6 space-y-2 text-sm">
          <h3 className="font-serif text-xl font-bold text-navy">Payment Summary</h3>
          <div className="flex justify-between pt-2 text-slate">
            <span>Method</span>
            <span className="uppercase font-medium text-navy">{order.paymentMethod}</span>
          </div>
          <div className="flex justify-between text-slate">
            <span>Subtotal</span>
            <span className="text-navy">{formatCurrency(order.subtotal)}</span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between text-sage">
              <span>Discount</span>
              <span>-{formatCurrency(order.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between text-slate">
            <span>Shipping</span>
            <span className="text-navy">
              {order.shippingFee === 0 ? 'FREE' : formatCurrency(order.shippingFee)}
            </span>
          </div>
          <div className="flex justify-between border-t border-beige pt-2 text-base font-bold text-navy">
            <span>Grand Total</span>
            <span>{formatCurrency(order.totalAmount)}</span>
          </div>
        </div>
      </div>

      <div className="card-surface p-6">
        <h3 className="mb-4 font-serif text-xl font-bold text-navy">Ordered Books</h3>
        <div className="divide-y divide-beige">
          {order.items.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between gap-4 py-3">
              <div className="flex items-center gap-3">
                <img
                  src={resolveAssetUrl(item.coverImage)}
                  alt={item.title}
                  className="h-14 w-10 rounded-sm object-cover"
                />
                <div>
                  <p className="text-sm font-semibold text-navy">{item.title}</p>
                  <p className="text-xs text-slate">
                    ISBN {item.isbn} · Qty {item.quantity} × {formatCurrency(item.effectiveUnitPrice)}
                  </p>
                </div>
              </div>
              <span className="font-semibold text-navy">{formatCurrency(item.lineTotal)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
