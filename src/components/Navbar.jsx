import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, Sun, Moon, Heart, ShoppingCart, Menu, X, User } from 'lucide-react';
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
  'absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-indigo-500 px-1 text-xs font-bold text-white';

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

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  const initials = (user?.username || user?.name || 'U')
    .split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

  const submitSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (q) navigate(`/products?search=${encodeURIComponent(q)}`);
    setSearchOpen(false);
    setQuery('');
  };

  const pill = ({ isActive }) =>
    `rounded-full px-6 py-2.5 text-base font-semibold transition-colors ${
      isActive ? 'bg-indigo-600 text-white' : 'text-white/80 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#050A18]">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link to="/" className="shrink-0">
          <img src="/logo.png" alt="Seven Store" className="h-12 rounded bg-white p-1" />
        </Link>

        <nav className="hidden gap-1 rounded-full border border-white/10 bg-white/5 p-1.5 md:flex">
          {links.map((l) => <NavLink key={l.to} to={l.to} end={l.end} className={pill}>{l.label}</NavLink>)}
        </nav>

        <div className="flex items-center gap-2">
          <button className={iconBtn} onClick={() => setSearchOpen((s) => !s)} aria-label="Search"><Search size={20} /></button>
          <button className={iconBtn} onClick={() => setDark((d) => !d)} aria-label="Toggle theme">
            {dark ? <Moon size={20} /> : <Sun size={20} />}
          </button>
          <Link to="/wishlist" className={`${iconBtn} hidden sm:grid`} aria-label="Wishlist">
            <Heart size={20} />
            {wishCount > 0 && <span className={badge}>{wishCount}</span>}
          </Link>
          <Link to="/cart" className={iconBtn} aria-label="Cart">
            <ShoppingCart size={20} />
            {itemCount > 0 && <span className={badge}>{itemCount}</span>}
          </Link>

          {isLoggedIn ? (
            <div className="relative">
              <button onClick={() => setUserMenu((s) => !s)} aria-label="Account"
                className="flex h-11 items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 font-semibold text-white hover:bg-white/10">
                <User size={18} /> {initials}
              </button>
              {userMenu && (
                <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-white/10 bg-slate-900 py-1 text-sm text-white shadow-xl" onClick={() => setUserMenu(false)}>
                  <Link to="/profile" className="block px-4 py-2.5 hover:bg-white/10">Profile</Link>
                  <Link to="/profile/orders" className="block px-4 py-2.5 hover:bg-white/10">My Orders</Link>
                  <button onClick={logout} className="block w-full px-4 py-2.5 text-left text-red-400 hover:bg-white/10">Logout</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="rounded-full bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-500">Login</Link>
          )}

          <button className={`${iconBtn} md:hidden`} onClick={() => setMenuOpen((s) => !s)} aria-label="Menu">
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <form onSubmit={submitSearch} className="border-t border-white/10 px-4 py-3 sm:px-6">
          <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products..."
            className="mx-auto block w-full max-w-2xl rounded-full border border-white/10 bg-white/5 px-5 py-3 text-white placeholder-white/50 outline-none focus:border-indigo-500" />
        </form>
      )}

      {menuOpen && (
        <nav className="flex flex-col gap-1 border-t border-white/10 p-3 md:hidden" onClick={() => setMenuOpen(false)}>
          {links.map((l) => <NavLink key={l.to} to={l.to} end={l.end} className={pill}>{l.label}</NavLink>)}
        </nav>
      )}
    </header>
  );
}
