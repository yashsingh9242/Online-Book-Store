import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  LogOut,
  Library,
  ShieldCheck,
  ChevronDown,
  Package,
  Clock,
  AlertCircle,
  Bookmark,
  Sparkles,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatCurrency, resolveAssetUrl } from '../utils/formatters';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { cartItemCount, wishlist, unreadNotifications } = useCart();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get(`/books?search=${encodeURIComponent(q)}&limit=5`);
        setSuggestions(data.books || []);
      } catch {
        setSuggestions([]);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setShowSuggestions(false);
    navigate(q ? `/books?search=${encodeURIComponent(q)}` : '/books');
    setMobileOpen(false);
  };

  const handleLogout = () => {
    logout();
    setAccountMenuOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `relative py-1 text-sm font-medium transition-colors ${
      isActive
        ? 'text-terracotta after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-terracotta after:rounded-full'
        : 'text-navy/80 hover:text-navy'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-beige bg-ivory/95 backdrop-blur-md">
      {/* Announcement Bar */}
      <div className="bg-navy px-4 py-2 text-center text-xs tracking-wide text-ivory/90">
        <span className="inline-flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-gold" />
          Free delivery on orders ₹799+ · Use <strong className="text-gold">READ15</strong> for 15% off · Separate Library Lending Shelf
        </span>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-3 shrink-0 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-gold shadow-sm ring-1 ring-gold/30 transition-transform group-hover:scale-105">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <span className="block font-serif text-2xl font-bold leading-none text-navy">
              BookNest
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-terracotta">
              Bookstore &amp; Library
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 lg:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/books" className={navLinkClass}>
            Catalog
          </NavLink>
          <NavLink to="/categories" className={navLinkClass}>
            Categories
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
        </nav>

        {/* Live Search Bar */}
        <div className="relative hidden max-w-xs flex-1 md:block">
          <form onSubmit={handleSearch}>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate" />
            <input
              type="search"
              value={searchQuery}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSuggestions(true);
              }}
              placeholder="Title, author, or ISBN..."
              className="w-full rounded-full border border-sand bg-white py-2 pl-10 pr-4 text-sm text-charcoal shadow-sm transition-all placeholder:text-slate/70 focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/10"
            />
          </form>

          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-beige bg-white shadow-elevated">
              {suggestions.map((b) => (
                <Link
                  key={b._id}
                  to={`/books/${b._id}`}
                  onClick={() => setShowSuggestions(false)}
                  className="flex items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-cream/60"
                >
                  <img
                    src={resolveAssetUrl(b.coverImage)}
                    alt={b.title}
                    className="h-11 w-8 rounded-sm object-cover shadow-sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-navy">{b.title}</p>
                    <p className="truncate text-[11px] text-slate">{b.author?.name}</p>
                  </div>
                  <span className="text-xs font-bold text-navy">
                    {formatCurrency(b.effectivePrice ?? b.price)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="hidden items-center gap-1.5 rounded-lg border border-navy/20 bg-cream px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-beige xl:inline-flex"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-terracotta" />
              Admin
            </Link>
          )}
          {(user?.role === 'librarian' || user?.role === 'admin') && (
            <Link
              to="/librarian"
              className="hidden items-center gap-1.5 rounded-lg border border-navy/20 bg-cream px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-beige xl:inline-flex"
            >
              <Library className="h-3.5 w-3.5 text-sage" />
              Librarian
            </Link>
          )}

          <Link
            to="/wishlist"
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-transparent text-navy transition-colors hover:border-beige hover:bg-white"
            title="Wishlist"
          >
            <Heart className="h-5 w-5" />
            {wishlist.length > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-bold text-ivory">
                {wishlist.length}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-transparent text-navy transition-colors hover:border-beige hover:bg-white"
            title="Shopping Bag"
          >
            <ShoppingBag className="h-5 w-5" />
            {cartItemCount > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-navy px-1 text-[10px] font-bold text-ivory">
                {cartItemCount}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((o) => !o)}
                className="flex items-center gap-2 rounded-full border border-sand bg-white px-3 py-1.5 text-xs font-semibold text-navy shadow-sm transition-colors hover:bg-cream"
              >
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-navy text-[11px] font-bold text-ivory">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="hidden max-w-[90px] truncate sm:inline">
                  {user.name.split(' ')[0]}
                </span>
                {unreadNotifications > 0 && (
                  <span className="h-2 w-2 rounded-full bg-terracotta" />
                )}
                <ChevronDown className="h-3.5 w-3.5 text-slate" />
              </button>

              {accountMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setAccountMenuOpen(false)}
                  />
                  <div className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border border-beige bg-white shadow-elevated">
                    <div className="bg-navy px-4 py-3 text-ivory">
                      <p className="truncate text-sm font-bold">{user.name}</p>
                      <p className="truncate text-xs text-ivory/75">{user.email}</p>
                      {user.libraryCardNumber && (
                        <p className="mt-1.5 inline-block rounded bg-navy-light px-2 py-0.5 font-mono text-[10px] font-semibold text-gold">
                          {user.libraryCardNumber}
                        </p>
                      )}
                    </div>

                    <div className="p-1.5">
                      {user.role === 'admin' && (
                        <Link
                          to="/admin"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-navy hover:bg-cream"
                        >
                          <ShieldCheck className="h-4 w-4 text-terracotta" /> Admin Dashboard
                        </Link>
                      )}
                      {(user.role === 'librarian' || user.role === 'admin') && (
                        <Link
                          to="/librarian"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-navy hover:bg-cream"
                        >
                          <Library className="h-4 w-4 text-sage" /> Librarian Panel
                        </Link>
                      )}
                      <Link
                        to="/profile"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-charcoal hover:bg-cream"
                      >
                        <User className="h-4 w-4 text-slate" /> Profile &amp; Addresses
                      </Link>
                      <Link
                        to="/orders"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-charcoal hover:bg-cream"
                      >
                        <Package className="h-4 w-4 text-slate" /> My Orders
                      </Link>
                      <Link
                        to="/my-borrowed"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-charcoal hover:bg-cream"
                      >
                        <Library className="h-4 w-4 text-slate" /> My Borrowed Books
                      </Link>
                      <Link
                        to="/borrowing-history"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-charcoal hover:bg-cream"
                      >
                        <Clock className="h-4 w-4 text-slate" /> Borrowing History
                      </Link>
                      <Link
                        to="/my-reservations"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-charcoal hover:bg-cream"
                      >
                        <Bookmark className="h-4 w-4 text-slate" /> My Reservations
                      </Link>
                      <Link
                        to="/fines"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-charcoal hover:bg-cream"
                      >
                        <AlertCircle className="h-4 w-4 text-slate" /> Fine History
                      </Link>
                    </div>

                    <div className="border-t border-beige p-1.5">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-terracotta hover:bg-rose-50"
                      >
                        <LogOut className="h-4 w-4" /> Sign Out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className="btn-outline px-4 py-2 text-xs">
                Sign In
              </Link>
              <Link to="/register" className="btn-primary px-4 py-2 text-xs">
                Join Free
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-navy hover:bg-cream lg:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-beige bg-ivory px-4 py-4 lg:hidden">
          <form onSubmit={handleSearch} className="mb-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, author, or ISBN..."
                className="input-field pl-9"
              />
            </div>
          </form>
          <div className="flex flex-col gap-2 text-sm font-semibold">
            <Link to="/" onClick={() => setMobileOpen(false)} className="rounded-lg px-2 py-2 text-navy hover:bg-cream">
              Home
            </Link>
            <Link to="/books" onClick={() => setMobileOpen(false)} className="rounded-lg px-2 py-2 text-navy hover:bg-cream">
              Books Catalog
            </Link>
            <Link to="/categories" onClick={() => setMobileOpen(false)} className="rounded-lg px-2 py-2 text-navy hover:bg-cream">
              Categories
            </Link>
            <Link to="/about" onClick={() => setMobileOpen(false)} className="rounded-lg px-2 py-2 text-navy hover:bg-cream">
              About Us
            </Link>
            <Link to="/contact" onClick={() => setMobileOpen(false)} className="rounded-lg px-2 py-2 text-navy hover:bg-cream">
              Contact Us
            </Link>
            {!isAuthenticated && (
              <div className="mt-2 flex gap-2 border-t border-beige pt-3">
                <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-outline flex-1">
                  Sign In
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary flex-1">
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
