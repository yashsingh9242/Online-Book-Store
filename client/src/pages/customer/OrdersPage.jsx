import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Download, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import { formatCurrency, formatDate, getErrorMessage } from '../../utils/formatters';

export default function OrdersPage() {
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [ordRes, payRes] = await Promise.all([
          api.get('/orders/my'),
          api.get('/payments/my'),
        ]);
        setOrders(ordRes.data.orders || []);
        setPayments(payRes.data.payments || []);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleDownloadInvoice = async (order) => {
    try {
      const response = await api.get(`/orders/${order._id}/invoice`, {
        responseType: 'blob',
      });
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

  if (loading) return <LoadingSpinner fullScreen label="Loading your orders..." />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-beige pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="section-kicker">Bookstore Purchases</p>
          <h1 className="mt-1 font-serif text-4xl font-bold text-navy">My Orders &amp; Payments</h1>
        </div>
        <div className="flex rounded-md border border-beige bg-cream p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`rounded px-4 py-1.5 ${tab === 'orders' ? 'bg-navy text-ivory' : 'text-slate'}`}
          >
            Orders ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('payments')}
            className={`rounded px-4 py-1.5 ${tab === 'payments' ? 'bg-navy text-ivory' : 'text-slate'}`}
          >
            Payment History ({payments.length})
          </button>
        </div>
      </div>

      <div className="mt-8">
        {tab === 'orders' ? (
          orders.length === 0 ? (
            <EmptyState
              icon={Package}
              title="No Orders Yet"
              description="Once you purchase books from our bookstore, your orders and PDF invoices appear here."
              actionLabel="Browse Bookstore"
              actionTo="/books"
            />
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order._id} className="card-surface p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-beige pb-4">
                    <div>
                      <p className="font-mono text-sm font-bold text-navy">{order.orderNumber}</p>
                      <p className="text-xs text-slate">
                        Placed {formatDate(order.createdAt)} · {order.items.length} item(s)
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={order.orderStatus} />
                      <StatusBadge status={order.paymentStatus} />
                      <span className="ml-2 text-base font-bold text-navy">
                        {formatCurrency(order.totalAmount)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1 text-sm text-charcoal">
                      {order.items.map((item, idx) => (
                        <p key={idx}>
                          {item.title} <span className="text-slate">× {item.quantity}</span>
                        </p>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleDownloadInvoice(order)}
                        className="btn-outline px-3 py-1.5 text-xs"
                      >
                        <Download className="h-3.5 w-3.5" /> Invoice PDF
                      </button>
                      <Link
                        to={`/orders/${order._id}/tracking`}
                        className="btn-primary px-4 py-1.5 text-xs"
                      >
                        Track Order
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : payments.length === 0 ? (
          <EmptyState
            icon={CreditCard}
            title="No Payment Records"
            description="Your bookstore and fine payment records will appear here."
          />
        ) : (
          <div className="card-surface overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-beige bg-cream/60 text-xs uppercase text-slate">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Gateway</th>
                  <th className="px-5 py-3">Reference</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige">
                {payments.map((p) => (
                  <tr key={p._id}>
                    <td className="px-5 py-3.5 text-xs text-slate">{formatDate(p.createdAt)}</td>
                    <td className="px-5 py-3.5 capitalize font-medium text-navy">{p.paymentType}</td>
                    <td className="px-5 py-3.5 uppercase text-xs">{p.gateway}</td>
                    <td className="px-5 py-3.5 text-xs text-slate">
                      {p.order?.orderNumber || p.notes || '—'}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-navy">
                      {formatCurrency(p.amount)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={p.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
