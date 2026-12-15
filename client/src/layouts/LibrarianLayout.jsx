import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Library,
  BookPlus,
  RotateCcw,
  Bookmark,
  Users,
  AlertCircle,
  LogOut,
  Menu,
  X,
  ArrowLeft,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LIBRARIAN_NAV = [
  { to: '/librarian', label: 'Desk Overview', icon: LayoutDashboard, end: true },
  { to: '/librarian/books', label: 'Library Catalog', icon: Library },
  { to: '/librarian/issue', label: 'Issue & Requests', icon: BookPlus },
  { to: '/librarian/returns', label: 'Returns & Overdue', icon: RotateCcw },
  { to: '/librarian/reservations', label: 'Reservations', icon: Bookmark },
  { to: '/librarian/members', label: 'Members', icon: Users },
  { to: '/librarian/fines', label: 'Fine Payments', icon: AlertCircle },
];

export default function LibrarianLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const linkClass = ({ isActive }) =>
    `flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-all ${
      isActive
        ? 'bg-gold text-navy-dark font-bold shadow-sm'
        : 'text-ivory/80 hover:bg-navy-light/70 hover:text-ivory'
    }`;

  return (
    <div className="flex min-h-screen bg-ivory">
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-navy-dark text-ivory transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-ivory/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-light text-gold ring-1 ring-gold/30">
              <BookOpen className="h-4 w-4" />
            </div>
            <div>
              <span className="font-serif text-xl font-bold leading-none text-ivory">BookNest</span>
              <span className="block text-[9px] font-bold uppercase tracking-[0.2em] text-gold">
                Librarian Desk
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded p-1 text-ivory/75 hover:bg-navy-light lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {LIBRARIAN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={linkClass}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-ivory/10 p-3 space-y-1">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-ivory/80 hover:bg-navy-light"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Storefront
          </Link>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-rose-200 hover:bg-navy-light"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-beige bg-white/95 px-4 py-3.5 backdrop-blur-sm sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-beige p-1.5 text-navy lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-serif text-2xl font-bold text-navy">
              Library Circulation &amp; Member Desk
            </h1>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="hidden font-medium text-slate sm:inline">{user?.name}</span>
            <span className="rounded-full bg-navy px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-gold">
              {user?.role}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
