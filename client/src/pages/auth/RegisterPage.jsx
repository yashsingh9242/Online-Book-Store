import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Library, ShoppingBag, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../utils/formatters';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const user = await register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      });
      toast.success(`Welcome to BookNest! Library card ${user.libraryCardNumber} issued.`);
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid overflow-hidden rounded-3xl border border-beige bg-white shadow-elevated lg:grid-cols-12">
        <div className="flex flex-col justify-between bg-gradient-to-br from-navy via-navy to-navy-dark p-8 text-ivory lg:col-span-5 lg:p-10">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-navy-light/50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
              <Sparkles className="h-3 w-3" /> Instant Membership
            </div>
            <h2 className="mt-6 font-serif text-3xl font-bold leading-tight text-ivory sm:text-4xl">
              One Card for Bookstore &amp; Library
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ivory/75">
              Sign up once to purchase collector editions and receive an automatic digital Library Card for borrowing physical books.
            </p>
          </div>

          <div className="mt-10 space-y-3 text-xs text-ivory/85">
            <div className="flex items-center gap-2.5">
              <Library className="h-4 w-4 text-gold" /> Borrow up to 4 books simultaneously
            </div>
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="h-4 w-4 text-gold" /> Tracked deliveries &amp; PDF tax invoices
            </div>
          </div>
        </div>

        <div className="p-8 sm:p-10 lg:col-span-7">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cream text-navy">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-serif text-3xl font-bold text-navy">Create Account</h1>
              <p className="text-xs text-slate">Join BookNest in seconds</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-navy">Full Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Yash Singh"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-navy">Email Address</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-navy">Phone Number</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98450 22110"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-navy">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Min 6 characters"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-navy">Confirm Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder="Re-enter password"
                className="input-field"
              />
            </div>

            <div className="sm:col-span-2 pt-2">
              <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                {submitting ? 'Creating Account...' : 'Create Account & Issue Library Card'}
              </button>
            </div>
          </form>

          <p className="mt-6 text-center text-xs text-slate">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-navy hover:text-terracotta">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
