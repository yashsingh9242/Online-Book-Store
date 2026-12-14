import { useState } from 'react';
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
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { cartItemCount, wishlist, unreadNotifications } = useCart();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/books?search=${encodeURIComponent(q)}` : '/books');
    setMobileOpen(false);
  };

  const handleLogout = () => {
    logout();
    setAccountMenuOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-terracotta' : 'text-navy/80 hover:text-navy'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-beige bg-ivory/95 backdrop-blur-sm">
      {/* Subtle Top Announcement Strip */}
      <div className="bg-navy px-4 py-1.5 text-center text-xs tracking-wide text-ivory/90">
        Complimentary shipping on bookstore orders above ₹799 · Separate Library Lending &amp; Online Store Editions
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-navy text-ivory">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <span className="block font-serif text-xl font-bold leading-none text-navy">
              BookNest
            </span>
            <span className="block text-[10px] uppercase tracking-[0.18em] text-slate">
              Bookstore &amp; Library
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 lg:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/books" className={navLinkClass}>
            Books Catalog
          </NavLink>
          <NavLink to="/categories" className={navLinkClass}>
            Categories
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About Us
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
        </nav>

        {/* Desktop Search */}
        <form onSubmit={handleSearch} className="hidden max-w-xs flex-1 md:flex">
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Title, author, or ISBN..."
              className="w-full rounded-full border border-sand bg-cream/60 py-1.5 pl-9 pr-4 text-sm text-charcoal placeholder:text-slate focus:border-navy focus:bg-white focus:outline-none"
            />
          </div>
        </form>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="hidden items-center gap-1.5 rounded-md border border-navy/20 bg-cream px-3 py-1.5 text-xs font-semibold text-navy hover:bg-beige xl:inline-flex"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}
          {(user?.role === 'librarian' || user?.role === 'admin') && (
            <Link
              to="/librarian"
              className="hidden items-center gap-1.5 rounded-md border border-navy/20 bg-cream px-3 py-1.5 text-xs font-semibold text-navy hover:bg-beige xl:inline-flex"
            >
              <Library className="h-3.5 w-3.5" />
              Librarian
            </Link>
          )}

          <Link
            to="/wishlist"
            className="relative flex h-9 w-9 items-center justify-center rounded-full text-navy transition-colors hover:bg-cream"
            title="Wishlist"
          >
            <Heart className="h-5 w-5" />
            {wishlist.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-bold text-ivory">
                {wishlist.length}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            className="relative flex h-9 w-9 items-center justify-center rounded-full text-navy transition-colors hover:bg-cream"
            title="Shopping Bag"
          >
            <ShoppingBag className="h-5 w-5" />
            {cartItemCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-navy px-1 text-[10px] font-bold text-ivory">
                {cartItemCount}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((o) => !o)}
                className="flex items-center gap-1.5 rounded-full border border-sand bg-cream px-2.5 py-1.5 text-xs font-medium text-navy hover:bg-beige"
              >
                <User className="h-4 w-4" />
                <span className="hidden max-w-[90px] truncate sm:inline">
                  {user.name.split(' ')[0]}
                </span>
                {unreadNotifications > 0 && (
                  <span className="h-2 w-2 rounded-full bg-terracotta" />
                )}
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {accountMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setAccountMenuOpen(false)}
                  />
                  <div className="absolute right-0 z-50 mt-2 w-60 rounded-lg border border-beige bg-white p-1.5 shadow-card">
                    <div className="border-b border-beige px-3 py-2">
                      <p className="truncate text-sm font-semibold text-navy">{user.name}</p>
                      <p className="truncate text-xs text-slate">{user.email}</p>
                      {user.libraryCardNumber && (
                        <p className="mt-1 text-[11px] font-medium text-terracotta">
                          Card: {user.libraryCardNumber}
                        </p>
                      )}
                    </div>

                    <div className="py-1">
                      {user.role === 'admin' && (
                        <Link
                          to="/admin"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold text-navy hover:bg-cream"
                        >
                          <ShieldCheck className="h-4 w-4" /> Admin Dashboard
                        </Link>
                      )}
                      {(user.role === 'librarian' || user.role === 'admin') && (
                        <Link
                          to="/librarian"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold text-navy hover:bg-cream"
                        >
                          <Library className="h-4 w-4" /> Librarian Panel
                        </Link>
                      )}
                      <Link
                        to="/profile"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2 rounded-md px-3 py-2 text-xs text-charcoal hover:bg-cream"
                      >
                        <User className="h-4 w-4 text-slate" /> Profile &amp; Addresses
                      </Link>
                      <Link
                        to="/orders"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2 rounded-md px-3 py-2 text-xs text-charcoal hover:bg-cream"
                      >
                        <Package className="h-4 w-4 text-slate" /> My Orders
                      </Link>
                      <Link
                        to="/my-borrowed"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2 rounded-md px-3 py-2 text-xs text-charcoal hover:bg-cream"
                      >
                        <Library className="h-4 w-4 text-slate" /> My Borrowed Books
                      </Link>
                      <Link
                        to="/borrowing-history"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2 rounded-md px-3 py-2 text-xs text-charcoal hover:bg-cream"
                      >
                        <Clock className="h-4 w-4 text-slate" /> Borrowing History
                      </Link>
                      <Link
                        to="/my-reservations"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2 rounded-md px-3 py-2 text-xs text-charcoal hover:bg-cream"
                      >
                        <Bookmark className="h-4 w-4 text-slate" /> My Reservations
                      </Link>
                      <Link
                        to="/fines"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2 rounded-md px-3 py-2 text-xs text-charcoal hover:bg-cream"
                      >
                        <AlertCircle className="h-4 w-4 text-slate" /> Fine History
                      </Link>
                    </div>

                    <div className="border-t border-beige pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs font-medium text-terracotta hover:bg-rose-50"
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
              <Link to="/login" className="btn-outline px-3.5 py-1.5 text-xs">
                Sign In
              </Link>
              <Link to="/register" className="btn-primary px-3.5 py-1.5 text-xs">
                Join
              </Link>
            </div>
          )}

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="flex h-9 w-9 items-center justify-center rounded-md text-navy hover:bg-cream lg:hidden"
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
          <div className="flex flex-col gap-2.5 text-sm font-medium">
            <Link to="/" onClick={() => setMobileOpen(false)} className="py-1 text-navy">
              Home
            </Link>
            <Link to="/books" onClick={() => setMobileOpen(false)} className="py-1 text-navy">
              Books Catalog
            </Link>
            <Link to="/categories" onClick={() => setMobileOpen(false)} className="py-1 text-navy">
              Categories
            </Link>
            <Link to="/about" onClick={() => setMobileOpen(false)} className="py-1 text-navy">
              About Us
            </Link>
            <Link to="/contact" onClick={() => setMobileOpen(false)} className="py-1 text-navy">
              Contact Us
            </Link>
            {!isAuthenticated && (
              <div className="mt-2 flex gap-2 border-t border-beige pt-3">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-outline flex-1"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary flex-1"
                >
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
