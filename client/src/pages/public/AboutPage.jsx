import { Link } from 'react-router-dom';
import { BookOpen, Library, ShieldCheck, Users } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="section-kicker">Our Story</p>
      <h1 className="mt-2 font-serif text-4xl font-bold text-navy sm:text-5xl">
        Where an Independent Bookstore Meets a Living Library
      </h1>
      <p className="mt-5 text-base leading-relaxed text-slate">
        Founded as a neighborhood sanctuary for serious readers, BookNest brings together two enduring traditions under one roof: a carefully curated retail bookstore for volumes you wish to keep, and a quiet lending library for exploratory reading and study.
      </p>

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <div className="card-surface p-6">
          <BookOpen className="h-6 w-6 text-terracotta" />
          <h2 className="mt-3 font-serif text-2xl font-bold text-navy">Curated Bookstore</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate">
            Every retail title is stocked directly from verified publishers, with crisp ISBN records, transparent discounts, and archival packaging delivered to your doorstep.
          </p>
        </div>
        <div className="card-surface p-6">
          <Library className="h-6 w-6 text-terracotta" />
          <h2 className="mt-3 font-serif text-2xl font-bold text-navy">Dedicated Lending Shelf</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate">
            Our physical library maintains a strictly separate circulating inventory. Members receive a digital library card, online borrow requests, renewals, and waitlist reservations.
          </p>
        </div>
        <div className="card-surface p-6">
          <Users className="h-6 w-6 text-terracotta" />
          <h2 className="mt-3 font-serif text-2xl font-bold text-navy">Dedicated Librarians</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate">
            Our reading room staff oversees book issuance, return inspections, reservation queues, and member assistance through an integrated circulation desk.
          </p>
        </div>
        <div className="card-surface p-6">
          <ShieldCheck className="h-6 w-6 text-terracotta" />
          <h2 className="mt-3 font-serif text-2xl font-bold text-navy">Transparent Policies</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate">
            Standard 14-day borrowing windows, automatic overdue notifications, and straightforward per-day fine tracking keep books circulating fairly for everyone.
          </p>
        </div>
      </div>

      <div className="mt-12 rounded-xl border border-beige bg-cream p-8 text-center">
        <h3 className="font-serif text-2xl font-bold text-navy">Ready to start reading?</h3>
        <p className="mt-2 text-sm text-slate">
          Browse our bookstore catalog or activate your library membership in seconds.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link to="/books" className="btn-primary">
            Explore Catalog
          </Link>
          <Link to="/contact" className="btn-outline">
            Visit &amp; Contact
          </Link>
        </div>
      </div>
    </div>
  );
}
