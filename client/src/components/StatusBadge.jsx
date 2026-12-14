const TONE_MAP = {
  // Orders
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  confirmed: 'bg-sky-50 text-sky-800 border-sky-200',
  processing: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  shipped: 'bg-blue-50 text-blue-800 border-blue-200',
  delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  cancelled: 'bg-rose-50 text-rose-800 border-rose-200',
  // Payments
  paid: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  failed: 'bg-rose-50 text-rose-800 border-rose-200',
  refunded: 'bg-stone-100 text-stone-700 border-stone-200',
  // Library
  borrowed: 'bg-sky-50 text-sky-800 border-sky-200',
  returned: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  overdue: 'bg-rose-50 text-rose-800 border-rose-200',
  approved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  rejected: 'bg-rose-50 text-rose-800 border-rose-200',
  waiting: 'bg-amber-50 text-amber-800 border-amber-200',
  ready: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  fulfilled: 'bg-stone-100 text-stone-700 border-stone-200',
  expired: 'bg-stone-100 text-stone-600 border-stone-200',
  unpaid: 'bg-rose-50 text-rose-800 border-rose-200',
  waived: 'bg-stone-100 text-stone-700 border-stone-200',
  active: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  suspended: 'bg-rose-50 text-rose-800 border-rose-200',
};

export default function StatusBadge({ status }) {
  const key = String(status || '').toLowerCase();
  const classes = TONE_MAP[key] || 'bg-cream text-navy border-sand';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${classes}`}
    >
      {status || 'unknown'}
    </span>
  );
}
