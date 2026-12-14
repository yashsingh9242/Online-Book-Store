import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../utils/formatters';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectFrom = location.state?.from?.pathname;

  const [portal, setPortal] = useState('customer');
  const [form, setForm] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login({ ...form, portal });
      toast.success(`Welcome back, ${user.name.split(' ')[0]}`);
      if (user.role === 'admin' && portal === 'admin') {
        navigate('/admin', { replace: true });
      } else if (['librarian', 'admin'].includes(user.role) && portal === 'librarian') {
        navigate('/librarian', { replace: true });
      } else if (redirectFrom) {
        navigate(redirectFrom, { replace: true });
      } else if (user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else if (user.role === 'librarian') {
        navigate('/librarian', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="card-surface p-8">
        <div className="text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md bg-navy text-ivory">
            <BookOpen className="h-5 w-5" />
          </div>
          <h1 className="mt-4 font-serif text-3xl font-bold text-navy">Sign In to BookNest</h1>
          <p className="mt-1 text-xs text-slate">
            Access your bookstore orders, wishlist, and library lending card
          </p>
        </div>

        {/* Role Portal Selector */}
        <div className="mt-6 grid grid-cols-3 gap-1 rounded-md bg-cream p-1 text-xs font-semibold">
          {[
            { id: 'customer', label: 'Reader' },
            { id: 'librarian', label: 'Librarian' },
            { id: 'admin', label: 'Admin' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setPortal(tab.id)}
              className={`rounded py-2 transition-colors ${
                portal === tab.id ? 'bg-navy text-ivory' : 'text-slate hover:text-navy'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Email Address</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate" />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="input-field pl-9"
              />
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-semibold text-navy">Password</label>
              <Link
                to="/forgot-password"
                className="text-xs font-medium text-terracotta hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate" />
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className="input-field pl-9"
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Signing In...' : `Sign In as ${portal.charAt(0).toUpperCase() + portal.slice(1)}`}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate">
          New to BookNest?{' '}
          <Link to="/register" className="font-semibold text-navy hover:text-terracotta">
            Create a reader account
          </Link>
        </p>
      </div>
    </div>
  );
}
