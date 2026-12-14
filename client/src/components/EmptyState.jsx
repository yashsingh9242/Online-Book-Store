import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';

export default function EmptyState({
  icon: Icon = BookOpen,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}) {
  return (
    <div className="card-surface flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-cream text-navy">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="font-serif text-2xl font-semibold text-navy">{title}</h3>
      {description && (
        <p className="mt-2 max-w-md text-sm text-slate">{description}</p>
      )}
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn-primary mt-6">
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button type="button" onClick={onAction} className="btn-primary mt-6">
          {actionLabel}
        </button>
      )}
    </div>
  );
}
