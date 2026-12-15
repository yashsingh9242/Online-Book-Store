import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, Lock, Mail, Sparkles, ShieldCheck } from 'lucide-react';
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
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid overflow-hidden rounded-3xl border border-beige bg-white shadow-elevated lg:grid-cols-12">
        {/* Left Editorial Panel */}
        <div className="flex flex-col justify-between bg-gradient-to-br from-navy via-navy to-navy-dark p-8 text-ivory lg:col-span-5 lg:p-10">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-navy-light/50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
              <Sparkles className="h-3 w-3" /> BookNest Sanctuary
            </div>
            <h2 className="mt-6 font-serif text-3xl font-bold leading-tight text-ivory sm:text-4xl">
              Your Personal Bookshelf &amp; Library Card
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ivory/75">
              Track bookstore deliveries, download PDF invoices, manage library borrowings, and reserve editions in one place.
            </p>
          </div>

          <div className="mt-10 rounded-2xl border border-ivory/15 bg-navy-light/40 p-5 text-xs">
            <div className="flex items-center gap-2 font-semibold text-gold">
              <ShieldCheck className="h-4 w-4" /> Role-Separated Access
            </div>
            <p className="mt-1.5 text-ivory/70">
              Select Reader, Librarian, or Admin portal on the right to enter your workspace.
            </p>
          </div>
        </div>

        {/* Right Sign-In Form */}
        <div className="p-8 sm:p-10 lg:col-span-7">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cream text-navy">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-serif text-3xl font-bold text-navy">Sign In</h1>
              <p className="text-xs text-slate">Welcome back to BookNest</p>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-3 gap-1.5 rounded-xl border border-beige bg-cream/70 p-1.5 text-xs font-bold">
            {[
              { id: 'customer', label: 'Reader' },
              { id: 'librarian', label: 'Librarian' },
              { id: 'admin', label: 'Admin' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPortal(tab.id)}
                className={`rounded-lg py-2.5 transition-all ${
                  portal === tab.id
                    ? 'bg-navy text-ivory shadow-sm'
                    : 'text-slate hover:text-navy'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-navy">Email Address</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate" />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-bold text-navy">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-terracotta hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate" />
                <input
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              {submitting
                ? 'Signing In...'
                : `Sign In as ${portal.charAt(0).toUpperCase() + portal.slice(1)}`}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate">
            New to BookNest?{' '}
            <Link to="/register" className="font-bold text-navy hover:text-terracotta">
              Create a free reader account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
