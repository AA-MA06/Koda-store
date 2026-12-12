import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Heart,
  Layers,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star,
  Headphones,
  Truck,
} from 'lucide-react';
import { toast } from 'react-toastify';
import useProducts from '../hooks/useProducts';
import ErrorState from '../components/ErrorState';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { addToCart } from '../services/cartService';
import { getErrorMessage } from '../api/axios';
import {
  categoryKey,
  categoryLabel,
  effectivePrice,
  idOf,
  imageOf,
  inStock,
  isFeatured,
  ratingOf,
  reviewCountOf,
} from '../services/productService';

const perks = [
  { icon: Truck, title: 'Free Shipping', desc: 'Complimentary delivery on qualifying orders.' },
  { icon: ShieldCheck, title: 'Secure Checkout', desc: 'Encrypted payments & buyer protection.' },
  { icon: RefreshCw, title: 'Easy Returns', desc: 'Hassle-free 14-day return policy.' },
  { icon: Headphones, title: '24/7 Support', desc: 'Dedicated help whenever you need it.' },
];

function HomeProductCard({ product }) {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const { refreshCart } = useCart();
  const { has, toggle } = useWishlist();
  const [adding, setAdding] = useState(false);

  const id = idOf(product);
  const img = imageOf(product);
  const price = effectivePrice(product);
  const originalPrice = Number(product.price) || 0;
  const hasDiscount = product.discountPrice > 0 && product.discountPrice < originalPrice;
  const available = inStock(product);
  const rating = ratingOf(product);
  const reviews = reviewCountOf(product);
  const cat = categoryLabel(categoryKey(product));
  const wishlisted = has(id);

  const handleAdd = async () => {
    if (!isLoggedIn) {
      toast.info('Please sign in to add items to your cart.');
      navigate('/login');
      return;
    }
    try {
      setAdding(true);
      await addToCart(id, 1);
      await refreshCart();
      toast.success('Added to cart');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = async () => {
    if (!isLoggedIn) {
      toast.info('Please sign in to save items to your wishlist.');
      navigate('/login');
      return;
    }
    try {
      await toggle(id);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden bg-surface-2">
        <Link to={`/products/${id}`} className="block h-full w-full">
          {img ? (
            <img
              src={img}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="grid h-full w-full place-items-center text-muted">
              <ShoppingBag size={40} />
            </div>
          )}
        </Link>

        {hasDiscount && (
          <span className="absolute left-3 top-3 rounded-full bg-rose-600 px-2.5 py-1 text-xs font-bold text-white shadow">
            -{Math.round(((originalPrice - price) / originalPrice) * 100)}%
          </span>
        )}

        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border backdrop-blur-sm transition-colors ${
            wishlisted
              ? 'border-rose-500 bg-rose-500 text-white'
              : 'border-line bg-surface/90 text-fg-soft hover:text-rose-500'
          }`}
        >
          <Heart size={16} className={wishlisted ? 'fill-current' : ''} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        {cat && <span className="text-xs font-semibold uppercase tracking-wider text-accent">{cat}</span>}
        <Link to={`/products/${id}`} className="mt-1 line-clamp-1 text-base font-bold text-fg hover:text-accent">
          {product.name}
        </Link>

        <div className="mt-2 flex items-center gap-1.5 text-xs text-muted">
          <Star size={14} className="fill-amber-400 text-amber-400" />
          <span className="font-semibold text-fg-soft">{rating ? rating.toFixed(1) : 'New'}</span>
          {reviews > 0 && <span>({reviews})</span>}
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-extrabold text-fg">${price.toFixed(2)}</span>
            {hasDiscount && (
              <span className="text-xs text-muted line-through">${originalPrice.toFixed(2)}</span>
            )}
          </div>

          <button
            type="button"
            disabled={!available || adding}
            onClick={handleAdd}
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-semibold text-accent-fg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingCart size={14} />
            {!available ? 'Out of Stock' : adding ? 'Adding...' : 'Add'}
          </button>
        </div>
      </div>
    </article>
  );
}

export default function Home() {
  const { products, categories, loading, error, reload } = useProducts();

  const featuredList = products.filter(isFeatured);
  const showcaseProducts = (featuredList.length > 0 ? featuredList : products).slice(0, 8);
  const heroSpotlight = showcaseProducts[0];

  return (
    <div className="space-y-16 pb-16">
      {/* Full-width Hero */}
      <section className="relative overflow-hidden bg-[#050A18] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-indigo-600/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-10 h-80 w-80 rounded-full bg-indigo-500/15 blur-3xl"
        />

        <div className="relative mx-auto grid max-w-[1600px] items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-300">
              <Sparkles size={14} />
              Curated Online Store
            </span>

            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Discover Essentials Built for <span className="text-indigo-400">Everyday Life</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
              Shop quality products across every category with transparent pricing, fast delivery, and a seamless checkout experience.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500"
              >
                Shop Now
                <ArrowRight size={18} />
              </Link>
              <Link
                to="/products?sort=rating"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Top Rated
              </Link>
            </div>

            <div className="flex flex-wrap gap-8 border-t border-white/10 pt-6 text-sm">
              <div>
                <p className="text-2xl font-extrabold text-white">{products.length || '100+'}</p>
                <p className="text-white/60">Products Available</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-white">{categories.length || '10+'}</p>
                <p className="text-white/60">Categories</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-white">24/7</p>
                <p className="text-white/60">Customer Support</p>
              </div>
            </div>
          </div>

          {/* Hero Spotlight Card */}
          <div className="mx-auto w-full max-w-md lg:ml-auto">
            {heroSpotlight ? (
              <Link
                to={`/products/${idOf(heroSpotlight)}`}
                className="block overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-md transition hover:border-indigo-400/40"
              >
                <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-slate-900">
                  {imageOf(heroSpotlight) ? (
                    <img
                      src={imageOf(heroSpotlight)}
                      alt={heroSpotlight.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="grid h-full w-full place-items-center text-white/40">
                      <ShoppingBag size={48} />
                    </div>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between gap-4 px-1">
                  <div className="min-w-0">
                    <span className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                      Featured Pick
                    </span>
                    <h2 className="truncate text-lg font-bold text-white">{heroSpotlight.name}</h2>
                  </div>
                  <span className="shrink-0 rounded-full bg-indigo-600 px-4 py-1.5 text-sm font-bold text-white">
                    ${effectivePrice(heroSpotlight).toFixed(2)}
                  </span>
                </div>
              </Link>
            ) : (
              <div className="grid aspect-[4/3] place-items-center rounded-3xl border border-white/10 bg-white/5 p-8 text-center">
                <div className="space-y-3">
                  <ShoppingBag size={48} className="mx-auto text-indigo-400" />
                  <p className="text-lg font-bold text-white">Koda Store</p>
                  <p className="text-sm text-white/60">Explore our latest arrivals and best sellers.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Value Propositions */}
      <section className="mx-auto max-w-[1600px] px-4 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {perks.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="flex items-start gap-4 rounded-2xl border border-line bg-surface-2 p-5"
            >
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
                <Icon size={22} />
              </div>
              <div>
                <h3 className="font-bold text-fg">{title}</h3>
                <p className="mt-1 text-sm text-muted">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      {(loading || categories.length > 0) && (
        <section className="mx-auto max-w-[1600px] space-y-6 px-4 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-fg sm:text-3xl">Shop by Category</h2>
              <p className="mt-1 text-sm text-muted">Browse collections tailored to what you need.</p>
            </div>
            <Link to="/products" className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline">
              View All <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-24 animate-pulse rounded-2xl bg-surface-2" />
              ))}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {categories.slice(0, 8).map((cat) => (
                <Link
                  key={cat.key}
                  to={`/products?category=${encodeURIComponent(cat.key)}`}
                  className="group flex items-center justify-between rounded-2xl border border-line bg-surface p-5 transition-all hover:border-accent hover:shadow-md"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="grid h-11 w-11 place-items-center rounded-xl bg-accent/10 text-accent transition-colors group-hover:bg-accent group-hover:text-accent-fg">
                      <Layers size={20} />
                    </div>
                    <div>
                      <h3 className="font-bold text-fg">{cat.label}</h3>
                      <p className="text-xs text-muted">{cat.count} {cat.count === 1 ? 'item' : 'items'}</p>
                    </div>
                  </div>
                  <ArrowRight size={18} className="text-muted transition-transform group-hover:translate-x-1 group-hover:text-accent" />
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Featured / Trending Products */}
      <section className="mx-auto max-w-[1600px] space-y-6 px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-fg sm:text-3xl">
              {featuredList.length > 0 ? 'Featured Products' : 'Latest Products'}
            </h2>
            <p className="mt-1 text-sm text-muted">Handpicked favorites ready to ship.</p>
          </div>
          <Link to="/products" className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline">
            Browse Catalog <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-[360px] animate-pulse rounded-2xl bg-surface-2" />
            ))}
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : showcaseProducts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line p-12 text-center text-muted">
            No products available yet. Check back soon!
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {showcaseProducts.map((product) => (
              <HomeProductCard key={idOf(product)} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Bottom Promotional CTA */}
      <section className="mx-auto max-w-[1600px] px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-[#050A18] p-8 text-white sm:p-12 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl font-extrabold sm:text-3xl">Ready to upgrade your everyday setup?</h2>
            <p className="text-sm text-white/70 sm:text-base">
              Explore the full Koda Store catalog, save your favorites to your wishlist, and track orders effortlessly.
            </p>
          </div>
          <Link
            to="/products"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-indigo-600 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            Explore All Products
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}
