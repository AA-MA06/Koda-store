import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, Sun, Moon, Heart, ShoppingCart, Menu, X, User, LogOut, Package, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/products', label: 'Shop' },
  { to: '/profile/orders', label: 'My Orders' },
  { to: '/wishlist', label: 'Wishlist' },
];

const iconBtn =
  'relative grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-white/5 text-white transition-colors hover:bg-white/10';
const badge =
  'absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-indigo-500 px-1 text-xs font-bold text-white shadow';

export default function Navbar() {
  const { isLoggedIn, user, logout } = useAuth();
  const { itemCount } = useCart();
  const { count: wishCount } = useWishlist();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const [query, setQuery] = useState('');
  const [dark, setDark] = useState(() => localStorage.getItem('theme') !== 'light');

  const userMenuRef = useRef(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    const onPointerDown = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenu(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setUserMenu(false);
        setSearchOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const initials = (user?.username || user?.name || 'U')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  const submitSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (q) navigate(`/products?search=${encodeURIComponent(q)}`);
    setSearchOpen(false);
    setQuery('');
  };

  const pill = ({ isActive }) =>
    `rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
      isActive ? 'bg-indigo-600 text-white shadow-sm' : 'text-white/80 hover:bg-white/5 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#050A18]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-3">
          <img src="/logo.png" alt="Koda Store" className="h-11 rounded-lg bg-white p-1" />
          <span className="hidden text-lg font-bold tracking-tight text-white sm:inline">Koda Store</span>
        </Link>

        <nav aria-label="Primary" className="hidden gap-1 rounded-full border border-white/10 bg-white/5 p-1.5 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={pill}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className={iconBtn}
            onClick={() => setSearchOpen((s) => !s)}
            aria-label="Search"
            aria-expanded={searchOpen}
          >
            <Search size={19} />
          </button>

          <button
            type="button"
            className={iconBtn}
            onClick={() => setDark((d) => !d)}
            aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {dark ? <Moon size={19} /> : <Sun size={19} />}
          </button>

          <Link to="/wishlist" className={`${iconBtn} hidden sm:grid`} aria-label="Wishlist">
            <Heart size={19} />
            {wishCount > 0 && <span className={badge}>{wishCount}</span>}
          </Link>

          <Link to="/cart" className={iconBtn} aria-label="Cart">
            <ShoppingCart size={19} />
            {itemCount > 0 && <span className={badge}>{itemCount}</span>}
          </Link>

          {isLoggedIn ? (
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserMenu((s) => !s)}
                aria-label="Account menu"
                aria-expanded={userMenu}
                className="flex h-11 items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                <User size={18} />
                <span>{initials}</span>
                <ChevronDown size={15} className={`transition-transform ${userMenu ? 'rotate-180' : ''}`} />
              </button>

              {userMenu && (
                <div
                  className="absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl border border-white/10 bg-slate-900 py-1.5 text-sm text-white shadow-2xl"
                  onClick={() => setUserMenu(false)}
                >
                  <div className="border-b border-white/10 px-4 py-2.5">
                    <p className="truncate font-semibold text-white">{user?.username || user?.name || 'Account'}</p>
                    {user?.email && <p className="truncate text-xs text-white/60">{user.email}</p>}
                  </div>
                  <Link to="/profile" className="flex items-center gap-2.5 px-4 py-2.5 transition-colors hover:bg-white/10">
                    <User size={16} className="text-indigo-400" />
                    Profile
                  </Link>
                  <Link to="/profile/orders" className="flex items-center gap-2.5 px-4 py-2.5 transition-colors hover:bg-white/10">
                    <Package size={16} className="text-indigo-400" />
                    My Orders
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-rose-400 transition-colors hover:bg-white/10"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
            >
              Login
            </Link>
          )}

          <button
            type="button"
            className={`${iconBtn} md:hidden`}
            onClick={() => setMenuOpen((s) => !s)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <form onSubmit={submitSearch} className="border-t border-white/10 px-4 py-3 sm:px-6">
          <div className="relative mx-auto max-w-2xl">
            <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/50" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products, brands, or categories..."
              className="block w-full rounded-full border border-white/10 bg-white/5 py-2.5 pl-11 pr-24 text-sm text-white placeholder-white/50 outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              Search
            </button>
          </div>
        </form>
      )}

      {menuOpen && (
        <nav
          aria-label="Mobile"
          className="flex flex-col gap-1 border-t border-white/10 p-3 md:hidden"
          onClick={() => setMenuOpen(false)}
        >
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={pill}>
              {l.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
