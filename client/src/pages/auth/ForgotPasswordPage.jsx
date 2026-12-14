import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { getErrorMessage } from '../../utils/formatters';

export default function ForgotPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [infoMessage, setInfoMessage] = useState('');
  const [devResetUrl, setDevResetUrl] = useState('');

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setInfoMessage(data.message);
      if (data.devResetUrl) {
        setDevResetUrl(data.devResetUrl);
      }
      toast.success('Reset request processed');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmReset = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post(`/auth/reset-password/${token}`, {
        password: newPassword,
      });
      toast.success(data.message);
      navigate('/login');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="card-surface p-8">
        <h1 className="font-serif text-3xl font-bold text-navy">
          {token ? 'Set New Password' : 'Reset Your Password'}
        </h1>
        <p className="mt-1 text-xs text-slate">
          {token
            ? 'Choose a strong password for your BookNest account.'
            : 'Enter your registered email address to receive a reset link.'}
        </p>

        {!token ? (
          <form onSubmit={handleRequestReset} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field"
              />
            </div>
            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? 'Processing...' : 'Send Reset Link'}
            </button>

            {infoMessage && (
              <div className="rounded-md border border-beige bg-cream p-3 text-xs text-navy">
                <p>{infoMessage}</p>
                {devResetUrl && (
                  <p className="mt-2 break-all">
                    Local dev link:{' '}
                    <a
                      href={devResetUrl}
                      className="font-semibold text-terracotta underline"
                    >
                      {devResetUrl}
                    </a>
                  </p>
                )}
              </div>
            )}
          </form>
        ) : (
          <form onSubmit={handleConfirmReset} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="input-field"
              />
            </div>
            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? 'Updating...' : 'Reset Password'}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-xs text-slate">
          Remembered your password?{' '}
          <Link to="/login" className="font-semibold text-navy hover:text-terracotta">
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
