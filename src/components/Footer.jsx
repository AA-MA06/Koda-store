import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldCheck, Truck, CreditCard } from 'lucide-react';

const shopLinks = [
  { to: '/products', label: 'All Products' },
  { to: '/products?sort=rating', label: 'Top Rated' },
  { to: '/products?sort=newest', label: 'New Arrivals' },
  { to: '/wishlist', label: 'Wishlist' },
  { to: '/cart', label: 'Shopping Cart' },
];

const accountLinks = [
  { to: '/profile', label: 'My Profile' },
  { to: '/profile/orders', label: 'Order History' },
  { to: '/login', label: 'Sign In' },
  { to: '/register', label: 'Create Account' },
];

const badges = [
  { icon: Truck, text: 'Fast & Free Delivery' },
  { icon: ShieldCheck, text: 'Buyer Protection' },
  { icon: CreditCard, text: 'Secure Payments' },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-[#050A18] text-white">
      <div className="mx-auto max-w-[1600px] px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <img src="/logo.png" alt="Koda Store" className="h-11 rounded-lg bg-white p-1" />
              <span className="text-xl font-bold tracking-tight text-white">Koda Store</span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-white/65">
              Curated essentials, modern electronics, and everyday gear delivered right to your door with care.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {badges.map(({ icon: Icon, text }) => (
                <span
                  key={text}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/80"
                >
                  <Icon size={13} className="text-indigo-400" />
                  {text}
                </span>
              ))}
            </div>
          </div>

          {/* Shop */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/90">Shop</h3>
            <ul className="space-y-2.5 text-sm text-white/65">
              {shopLinks.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="transition-colors hover:text-indigo-400">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/90">Account</h3>
            <ul className="space-y-2.5 text-sm text-white/65">
              {accountLinks.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="transition-colors hover:text-indigo-400">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/90">Contact Us</h3>
            <ul className="space-y-3 text-sm text-white/65">
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="mt-0.5 shrink-0 text-indigo-400" />
                <span>Cairo, Egypt — Worldwide Shipping</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={16} className="shrink-0 text-indigo-400" />
                <a href="mailto:support@kodastore.com" className="transition-colors hover:text-indigo-400">
                  support@kodastore.com
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={16} className="shrink-0 text-indigo-400" />
                <span>+20 100 000 0000</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/50 sm:flex-row">
          <p>&copy; {year} Koda Store. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/products" className="transition-colors hover:text-white">
              Catalog
            </Link>
            <Link to="/profile/orders" className="transition-colors hover:text-white">
              Track Order
            </Link>
            <Link to="/cart" className="transition-colors hover:text-white">
              Cart
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
