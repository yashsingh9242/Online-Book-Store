import { Link } from 'react-router-dom';
import { BookX } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-cream text-terracotta">
        <BookX className="h-8 w-8" />
      </div>
      <p className="mt-5 section-kicker">404 · Page Missing</p>
      <h1 className="mt-2 font-serif text-4xl font-bold text-navy sm:text-5xl">
        This Volume Could Not Be Located
      </h1>
      <p className="mt-3 text-sm text-slate">
        The shelf or route you requested does not exist. Let us guide you back to the main reading room.
      </p>
      <div className="mt-8 flex gap-3">
        <Link to="/" className="btn-primary">
          Return Home
        </Link>
        <Link to="/books" className="btn-outline">
          Browse Books
        </Link>
      </div>
    </div>
  );
}
