import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  FiChevronDown,
  FiGrid,
  FiLogOut,
  FiMenu,
  FiMessageSquare,
  FiMoon,
  FiPlus,
  FiSun,
  FiTag,
  FiUser,
  FiUsers,
  FiX,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Avatar, RoleBadge } from './ui';

const USER_LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: FiGrid },
  { to: '/tickets', label: 'My Tickets', icon: FiTag },
  { to: '/chat', label: 'AI Assistant', icon: FiMessageSquare },
];

const ADMIN_LINKS = [
  { to: '/admin', label: 'Dashboard', icon: FiGrid },
  { to: '/admin/tickets', label: 'All Tickets', icon: FiTag },
  { to: '/admin/users', label: 'Users', icon: FiUsers },
  { to: '/chat', label: 'AI Assistant', icon: FiMessageSquare },
];

const Brand = () => (
  <Link to="/" className="flex shrink-0 items-center gap-2.5">
    <span
      className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br
                 from-brand-500 to-violet-600 text-white shadow-sm"
    >
      <FiTag className="h-4 w-4" strokeWidth={2.5} />
    </span>
    <span className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-white">
      SupportDesk<span className="text-brand-600 dark:text-brand-400"> AI</span>
    </span>
  </Link>
);

const ThemeToggle = () => {
  const { isDark, toggleTheme } = useTheme();
  return (
    <button
      onClick={toggleTheme}
      className="rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900
                 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
    >
      {isDark ? <FiSun className="h-[18px] w-[18px]" /> : <FiMoon className="h-[18px] w-[18px]" />}
    </button>
  );
};

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const links = isAdmin ? ADMIN_LINKS : USER_LINKS;

  // Any navigation closes both menus.
  useEffect(() => {
    setMenuOpen(false);
    setDropdownOpen(false);
  }, [location.pathname]);

  // Click-outside and Escape close the account dropdown.
  useEffect(() => {
    if (!dropdownOpen) return;
    const onClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setDropdownOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [dropdownOpen]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const linkClass = ({ isActive }) =>
    `rounded-xl px-3 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
    }`;

  return (
    <header
      className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur-xl
                 dark:border-slate-800 dark:bg-slate-950/80"
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Brand />

          {isAuthenticated && (
            <div className="hidden items-center gap-1 md:flex">
              {links.map(({ to, label }) => (
                <NavLink key={to} to={to} end={to === '/admin'} className={linkClass}>
                  {label}
                </NavLink>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          {isAuthenticated ? (
            <>
              {!isAdmin && (
                <Link to="/tickets/new" className="btn-primary btn-sm hidden sm:inline-flex">
                  <FiPlus className="h-4 w-4" />
                  New Ticket
                </Link>
              )}

              {/* Account dropdown */}
              <div className="relative hidden md:block" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen((o) => !o)}
                  className="flex items-center gap-2 rounded-xl p-1 pr-2 transition hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-expanded={dropdownOpen}
                  aria-haspopup="menu"
                >
                  <Avatar name={user.fullName} size="sm" />
                  <FiChevronDown
                    className={`h-4 w-4 text-slate-400 transition-transform ${
                      dropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {dropdownOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-60 animate-scale-in overflow-hidden rounded-2xl border
                               border-slate-200 bg-white shadow-lift dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {user.fullName}
                      </p>
                      <p className="truncate text-xs text-muted">{user.email}</p>
                      <div className="mt-2">
                        <RoleBadge role={user.role} />
                      </div>
                    </div>
                    <div className="p-1.5">
                      <Link
                        to="/profile"
                        role="menuitem"
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 transition
                                   hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <FiUser className="h-4 w-4" />
                        My Profile
                      </Link>
                      <button
                        onClick={handleLogout}
                        role="menuitem"
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 transition
                                   hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                      >
                        <FiLogOut className="h-4 w-4" />
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="rounded-xl p-2.5 text-slate-600 transition hover:bg-slate-100 dark:text-slate-400
                           dark:hover:bg-slate-800 md:hidden"
                aria-label="Toggle navigation menu"
                aria-expanded={menuOpen}
              >
                {menuOpen ? <FiX className="h-5 w-5" /> : <FiMenu className="h-5 w-5" />}
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn-ghost btn-sm">
                Sign in
              </Link>
              <Link to="/register" className="btn-primary btn-sm">
                Get started
              </Link>
            </div>
          )}
        </div>
      </nav>

      {/* Mobile drawer */}
      {isAuthenticated && menuOpen && (
        <div className="animate-fade-in border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-950 md:hidden">
          <div className="mb-3 flex items-center gap-3 rounded-xl surface-muted p-3">
            <Avatar name={user.fullName} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                {user.fullName}
              </p>
              <p className="truncate text-xs text-muted">{user.email}</p>
            </div>
            <RoleBadge role={user.role} />
          </div>

          <div className="grid gap-1">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/admin'}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}

            {!isAdmin && (
              <NavLink
                to="/tickets/new"
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700
                           transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <FiPlus className="h-4 w-4" />
                New Ticket
              </NavLink>
            )}

            <NavLink
              to="/profile"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700
                         transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <FiUser className="h-4 w-4" />
              My Profile
            </NavLink>

            <button
              onClick={handleLogout}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600
                         transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
            >
              <FiLogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
