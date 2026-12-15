import { Link } from 'react-router-dom';
import { BookOpen, Library, ShieldCheck, Users } from 'lucide-react';

export default function AboutPage() {
  return (
    <div>
      <section className="border-b border-beige bg-cream/65 py-14">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="section-kicker">Our Story</p>
          <h1 className="mt-2 font-serif text-4xl font-bold text-navy sm:text-5xl">
            Where an Independent Bookstore Meets a Living Library
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-slate">
            Founded as a neighborhood sanctuary for serious readers, BookNest brings together two enduring traditions under one roof: a curated retail bookstore for volumes you wish to keep, and a quiet lending library for exploratory study.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2">
          {[
            [BookOpen, 'Curated Bookstore', 'Every retail title is stocked directly from verified publishers, with crisp ISBN records, transparent discounts, and archival packaging delivered to your doorstep.'],
            [Library, 'Dedicated Lending Shelf', 'Our physical library maintains a strictly separate circulating inventory. Members receive a digital library card, online borrow requests, renewals, and waitlist reservations.'],
            [Users, 'Dedicated Librarians', 'Our reading room staff oversees book issuance, return inspections, reservation queues, and member assistance through an integrated circulation desk.'],
            [ShieldCheck, 'Transparent Policies', 'Standard 14-day borrowing windows, automatic overdue notifications, and straightforward per-day fine tracking keep books circulating fairly for everyone.'],
          ].map(([Icon, title, desc]) => (
            <div key={title} className="card-surface p-7 transition-shadow hover:shadow-card">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cream text-terracotta">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-serif text-2xl font-bold text-navy">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate">{desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-3xl border border-gold/30 bg-navy p-10 text-center text-ivory shadow-elevated">
          <h3 className="font-serif text-3xl font-bold text-ivory">Ready to start reading?</h3>
          <p className="mt-2 text-sm text-ivory/75">
            Browse our bookstore catalog or activate your library membership in seconds.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/books" className="rounded-xl bg-gold px-6 py-3 text-sm font-bold text-navy-dark hover:bg-ivory">
              Explore Catalog
            </Link>
            <Link to="/contact" className="rounded-xl border border-ivory/25 px-6 py-3 text-sm font-semibold text-ivory hover:bg-ivory/10">
              Visit &amp; Contact
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
