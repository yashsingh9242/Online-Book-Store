import { useEffect, useState } from 'react';
import {
  BookOpen,
  Users,
  ShoppingCart,
  IndianRupee,
  Library,
  Clock,
  AlertTriangle,
  PackageCheck,
  Boxes,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import { formatCurrency, formatDate, getErrorMessage } from '../../utils/formatters';

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Calculating live analytics..." />;
  if (!data) return null;

  const { stats, charts, recentOrders, recentActivities } = data;

  const kpis = [
    { label: 'Total Books', value: stats.totalBooks, icon: BookOpen, sub: 'Active catalog titles' },
    { label: 'Total Users', value: stats.totalUsers, icon: Users, sub: 'All registered accounts' },
    { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingCart, sub: 'Bookstore orders' },
    {
      label: 'Total Revenue',
      value: formatCurrency(stats.totalRevenue),
      icon: IndianRupee,
      sub: 'Non-cancelled sales',
    },
    {
      label: 'Library Members',
      value: stats.totalLibraryMembers,
      icon: Library,
      sub: 'Active memberships',
    },
    {
      label: 'Active Borrowings',
      value: stats.activeBorrowings,
      icon: Clock,
      sub: 'Copies currently out',
    },
    {
      label: 'Overdue Books',
      value: stats.overdueBooks,
      icon: AlertTriangle,
      sub: 'Past return due date',
    },
    {
      label: 'Pending Orders',
      value: stats.pendingOrders,
      icon: PackageCheck,
      sub: 'Awaiting dispatch',
    },
    {
      label: 'Available Inventory',
      value: stats.availableInventory,
      icon: Boxes,
      sub: `${stats.storeStock} store · ${stats.libraryAvailable} library`,
    },
  ];

  return (
    <div className="space-y-8">
      {/* 9 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="card-surface flex items-start justify-between p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate">
                  {item.label}
                </p>
                <p className="mt-1.5 font-serif text-3xl font-bold text-navy">{item.value}</p>
                <p className="mt-1 text-xs text-slate">{item.sub}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-cream text-navy">
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* 5 Recharts Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-5">
          <h3 className="font-serif text-xl font-bold text-navy">Monthly Revenue (₹)</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.monthlyRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAE2D6" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area type="monotone" dataKey="revenue" stroke="#14213D" fill="#EAE2D6" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5">
          <h3 className="font-serif text-xl font-bold text-navy">Monthly Orders</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.monthlyOrders}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAE2D6" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="orders" fill="#A44A3F" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5">
          <h3 className="font-serif text-xl font-bold text-navy">Popular Books (Sales)</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.popularBooks} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#EAE2D6" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="sales" fill="#14213D" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5">
          <h3 className="font-serif text-xl font-bold text-navy">Most Borrowed Books</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.mostBorrowedBooks} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#EAE2D6" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="borrows" fill="#3F6A58" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5 lg:col-span-2">
          <h3 className="font-serif text-xl font-bold text-navy">Customer Registrations</h3>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts.customerRegistrations}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAE2D6" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="customers" stroke="#B67B2E" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Orders & Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-5">
          <h3 className="mb-4 font-serif text-xl font-bold text-navy">Recent Orders</h3>
          <div className="divide-y divide-beige text-sm">
            {recentOrders.map((ord) => (
              <div key={ord._id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="font-mono text-xs font-bold text-navy">{ord.orderNumber}</p>
                  <p className="text-xs text-slate">{ord.user?.name || 'Customer'}</p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={ord.orderStatus} />
                  <span className="font-semibold text-navy">{formatCurrency(ord.totalAmount)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card-surface p-5">
          <h3 className="mb-4 font-serif text-xl font-bold text-navy">Recent Activity</h3>
          <div className="divide-y divide-beige text-xs">
            {recentActivities.map((act) => (
              <div key={act._id} className="py-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-navy">{act.action}</span>
                  <span className="text-slate">{formatDate(act.createdAt)}</span>
                </div>
                <p className="mt-0.5 text-slate">{act.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
