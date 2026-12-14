import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getErrorMessage } from '../../utils/formatters';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get('/admin/settings')
      .then((res) => setSettings(res.data.settings))
      .catch((err) => toast.error(getErrorMessage(err)));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/admin/settings', settings);
      setSettings(data.settings);
      toast.success('Website & library settings saved');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (!settings) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-bold text-navy">Website &amp; Library Settings</h2>
        <p className="text-xs text-slate">
          Super-admin configuration for shipping, payments, borrowing limits, and daily overdue fines
        </p>
      </div>

      <form onSubmit={handleSave} className="card-surface grid gap-5 p-6 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-navy">Store Name</label>
          <input
            type="text"
            value={settings.storeName}
            onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-navy">Contact Email</label>
          <input
            type="email"
            value={settings.contactEmail}
            onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-navy">Standard Shipping Fee (₹)</label>
          <input
            type="number"
            value={settings.shippingFee}
            onChange={(e) => setSettings({ ...settings, shippingFee: Number(e.target.value) })}
            className="input-field"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-navy">Free Shipping Threshold (₹)</label>
          <input
            type="number"
            value={settings.freeShippingThreshold}
            onChange={(e) =>
              setSettings({ ...settings, freeShippingThreshold: Number(e.target.value) })
            }
            className="input-field"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-navy">Default Borrow Days</label>
          <input
            type="number"
            value={settings.defaultBorrowDays}
            onChange={(e) =>
              setSettings({ ...settings, defaultBorrowDays: Number(e.target.value) })
            }
            className="input-field"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-navy">Overdue Fine Per Day (₹)</label>
          <input
            type="number"
            value={settings.finePerDay}
            onChange={(e) => setSettings({ ...settings, finePerDay: Number(e.target.value) })}
            className="input-field"
          />
        </div>
        <div className="flex items-center gap-6 sm:col-span-2">
          <label className="inline-flex items-center gap-2 text-sm font-medium text-navy">
            <input
              type="checkbox"
              checked={settings.enableCod}
              onChange={(e) => setSettings({ ...settings, enableCod: e.target.checked })}
            />
            Enable Cash on Delivery
          </label>
          <label className="inline-flex items-center gap-2 text-sm font-medium text-navy">
            <input
              type="checkbox"
              checked={settings.enableRazorpay}
              onChange={(e) => setSettings({ ...settings, enableRazorpay: e.target.checked })}
            />
            Enable Razorpay Payments
          </label>
        </div>

        <div className="sm:col-span-2">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : 'Save Configuration'}
          </button>
        </div>
      </form>
    </div>
  );
}
