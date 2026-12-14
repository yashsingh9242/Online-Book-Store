import { Link } from 'react-router-dom';
import { BookOpen, Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-sand bg-navy text-ivory/85">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-ivory text-navy">
                <BookOpen className="h-5 w-5" />
              </div>
              <span className="font-serif text-2xl font-bold text-ivory">BookNest</span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-ivory/70">
              An independent editorial bookstore and community lending library. Thoughtfully curated titles for purchase and quiet reading room borrowing.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-sand">
              Bookstore &amp; Library
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/books" className="hover:text-ivory">
                  All Books
                </Link>
              </li>
              <li>
                <Link to="/categories" className="hover:text-ivory">
                  Browse Categories
                </Link>
              </li>
              <li>
                <Link to="/books?specialOffer=true" className="hover:text-ivory">
                  Special Offers
                </Link>
              </li>
              <li>
                <Link to="/my-borrowed" className="hover:text-ivory">
                  My Borrowed Books
                </Link>
              </li>
              <li>
                <Link to="/my-reservations" className="hover:text-ivory">
                  Library Reservations
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-sand">
              Information &amp; Policy
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="hover:text-ivory">
                  About BookNest
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-ivory">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-ivory">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-ivory">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-ivory">
                  Staff &amp; Member Login
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-sand">
              Reading Room Desk
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-ivory/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sand" />
                <span>42 Heritage Arcade, Church Street, Bengaluru 560001</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-sand" />
                <span>+91 80 4120 8890</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-sand" />
                <span>concierge@booknest.local</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-ivory/15 pt-8 text-xs text-ivory/60 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} BookNest Bookstore &amp; Library. All rights reserved.</p>
          <p>Mon – Sat: 9:30 AM – 8:30 PM · Sun: 10:30 AM – 6:30 PM</p>
        </div>
      </div>
    </footer>
  );
}
