import { useEffect, useState } from 'react';
import { Bell, KeyRound, MapPin, Plus, Trash2, UserCheck, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, getErrorMessage } from '../../utils/formatters';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const { refreshStoreState } = useCart();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
  });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [addresses, setAddresses] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    line1: '',
    city: '',
    state: '',
    postalCode: '',
    label: 'Home',
  });

  const loadExtras = async () => {
    try {
      const [addrRes, notifRes] = await Promise.all([
        api.get('/addresses'),
        api.get('/notifications'),
      ]);
      setAddresses(addrRes.data.addresses || []);
      setNotifications(notifRes.data.notifications || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadExtras();
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/profile', profileForm);
      await refreshUser();
      toast.success('Profile updated');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/change-password', pwForm);
      toast.success('Password updated');
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      await api.post('/addresses', addrForm);
      toast.success('Address added');
      setShowAddrForm(false);
      setAddrForm({
        fullName: user?.name || '',
        phone: user?.phone || '',
        line1: '',
        city: '',
        state: '',
        postalCode: '',
        label: 'Home',
      });
      loadExtras();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await api.delete(`/addresses/${id}`);
      toast.success('Address removed');
      loadExtras();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleMarkAllRead = async () => {
    await api.put('/notifications/read-all');
    loadExtras();
    refreshStoreState();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-beige pb-5">
        <p className="section-kicker">Member Account</p>
        <h1 className="mt-1.5 font-serif text-4xl font-bold text-navy">Profile &amp; Library Card</h1>
      </div>

      {/* Luxury Embossed Digital Library Card */}
      <div className="relative overflow-hidden rounded-3xl border border-gold/40 bg-gradient-to-br from-navy-dark via-navy to-navy-light p-7 text-ivory shadow-elevated sm:p-9">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-gold">
              <Sparkles className="h-3.5 w-3.5" /> Official BookNest Patron Card
            </div>
            <h2 className="mt-2 font-serif text-3xl font-bold text-ivory sm:text-4xl">
              {user?.name}
            </h2>
            <p className="mt-1 text-sm text-ivory/75">{user?.email}</p>
          </div>
          <div className="rounded-2xl border border-gold/30 bg-navy-dark/70 px-6 py-4 text-left sm:text-right">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
              Library Card Number
            </p>
            <p className="mt-1 font-mono text-xl font-bold tracking-wider text-ivory">
              {user?.libraryCardNumber || 'STAFF-ACCESS'}
            </p>
            <div className="mt-2 flex items-center gap-2.5 sm:justify-end">
              <StatusBadge status={user?.membershipStatus || 'active'} />
              <span className="text-xs font-medium text-ivory/75">
                Limit: {user?.maxBorrowLimit || 4} books
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <form onSubmit={handleProfileSave} className="card-surface space-y-4 p-6">
          <h3 className="flex items-center gap-2 font-serif text-2xl font-bold text-navy">
            <UserCheck className="h-5 w-5 text-terracotta" /> Personal Details
          </h3>
          <div>
            <label className="mb-1 block text-xs font-bold text-navy">Full Name</label>
            <input
              type="text"
              required
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-navy">Phone</label>
            <input
              type="tel"
              value={profileForm.phone}
              onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              className="input-field"
            />
          </div>
          <button type="submit" className="btn-primary">
            Save Changes
          </button>
        </form>

        <form onSubmit={handlePasswordChange} className="card-surface space-y-4 p-6">
          <h3 className="flex items-center gap-2 font-serif text-2xl font-bold text-navy">
            <KeyRound className="h-5 w-5 text-terracotta" /> Security
          </h3>
          <div>
            <label className="mb-1 block text-xs font-bold text-navy">Current Password</label>
            <input
              type="password"
              required
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-navy">New Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              className="input-field"
            />
          </div>
          <button type="submit" className="btn-secondary">
            Update Password
          </button>
        </form>
      </div>

      <div className="card-surface p-6">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 font-serif text-2xl font-bold text-navy">
            <MapPin className="h-5 w-5 text-terracotta" /> Saved Delivery Addresses
          </h3>
          <button
            type="button"
            onClick={() => setShowAddrForm((v) => !v)}
            className="btn-outline px-3 py-1.5 text-xs"
          >
            <Plus className="h-3.5 w-3.5" /> Add Address
          </button>
        </div>

        {showAddrForm && (
          <form onSubmit={handleAddAddress} className="mt-4 grid gap-3 border-b border-beige pb-5 sm:grid-cols-2">
            <input
              type="text"
              required
              placeholder="Full Name"
              value={addrForm.fullName}
              onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
              className="input-field"
            />
            <input
              type="tel"
              required
              placeholder="Phone"
              value={addrForm.phone}
              onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
              className="input-field"
            />
            <input
              type="text"
              required
              placeholder="Street Address"
              value={addrForm.line1}
              onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
              className="input-field sm:col-span-2"
            />
            <input
              type="text"
              required
              placeholder="City"
              value={addrForm.city}
              onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
              className="input-field"
            />
            <input
              type="text"
              required
              placeholder="State"
              value={addrForm.state}
              onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
              className="input-field"
            />
            <input
              type="text"
              required
              placeholder="Postal Code"
              value={addrForm.postalCode}
              onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })}
              className="input-field"
            />
            <button type="submit" className="btn-primary">
              Save Address
            </button>
          </form>
        )}

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {addresses.map((addr) => (
            <div key={addr._id} className="flex items-start justify-between rounded-xl border border-beige bg-ivory/50 p-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-terracotta">
                  {addr.label} {addr.isDefault ? '· Default' : ''}
                </span>
                <p className="mt-1 text-sm font-bold text-navy">{addr.fullName}</p>
                <p className="text-xs text-slate">
                  {addr.line1}, {addr.city}, {addr.state} {addr.postalCode}
                </p>
                <p className="mt-1 text-xs text-slate">{addr.phone}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteAddress(addr._id)}
                className="text-slate hover:text-terracotta"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="card-surface p-6">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 font-serif text-2xl font-bold text-navy">
            <Bell className="h-5 w-5 text-terracotta" /> Notifications
          </h3>
          {notifications.some((n) => !n.isRead) && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="text-xs font-bold text-navy hover:text-terracotta"
            >
              Mark all read
            </button>
          )}
        </div>
        <div className="mt-4 space-y-2.5">
          {notifications.length === 0 ? (
            <p className="text-sm text-slate">No notifications yet.</p>
          ) : (
            notifications.map((n) => (
              <div
                key={n._id}
                className={`rounded-xl border p-3.5 text-sm ${
                  n.isRead ? 'border-beige bg-white' : 'border-navy/25 bg-cream/70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-navy">{n.title}</span>
                  <span className="text-xs text-slate">{formatDate(n.createdAt)}</span>
                </div>
                <p className="mt-0.5 text-xs text-slate">{n.message}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
