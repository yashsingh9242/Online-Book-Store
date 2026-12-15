import { Link } from 'react-router-dom';
import { BookOpen, Mail, MapPin, Phone, Clock } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-gold/25 bg-navy-dark text-ivory/85">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-light text-gold ring-1 ring-gold/40">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <span className="block font-serif text-2xl font-bold leading-none text-ivory">
                  BookNest
                </span>
                <span className="block text-[10px] uppercase tracking-[0.2em] text-gold">
                  Bookstore &amp; Library
                </span>
              </div>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-ivory/70">
              An independent editorial bookstore and community lending library. Thoughtfully curated volumes for personal ownership and quiet reading room circulation.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
              Bookstore &amp; Library
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
              <li><Link to="/books" className="transition-colors hover:text-ivory">All Books Catalog</Link></li>
              <li><Link to="/categories" className="transition-colors hover:text-ivory">Browse Subjects</Link></li>
              <li><Link to="/books?specialOffer=true" className="transition-colors hover:text-ivory">Special Offers</Link></li>
              <li><Link to="/my-borrowed" className="transition-colors hover:text-ivory">My Borrowed Books</Link></li>
              <li><Link to="/my-reservations" className="transition-colors hover:text-ivory">Library Reservations</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
              Information &amp; Governance
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
              <li><Link to="/about" className="transition-colors hover:text-ivory">About BookNest</Link></li>
              <li><Link to="/contact" className="transition-colors hover:text-ivory">Contact Desk</Link></li>
              <li><Link to="/privacy-policy" className="transition-colors hover:text-ivory">Privacy Policy</Link></li>
              <li><Link to="/terms" className="transition-colors hover:text-ivory">Terms &amp; Conditions</Link></li>
              <li><Link to="/login" className="transition-colors hover:text-ivory">Staff &amp; Member Portal</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
              Reading Room Desk
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-ivory/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>42 Heritage Arcade, Church Street, Bengaluru 560001</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-gold" />
                <span>+91 80 4120 8890</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gold" />
                <span>concierge@booknest.local</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-gold" />
                <span>Mon–Sat: 9:30 AM – 8:30 PM</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-ivory/10 pt-8 text-xs text-ivory/55 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} BookNest Bookstore &amp; Library. All rights reserved.</p>
          <p>Curated Retail Editions · Separate Lending Shelf</p>
        </div>
      </div>
    </footer>
  );
}
