import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { toast } from 'react-toastify';
import { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { addToCart } from '../services/cartService';
import { categoryKey, effectivePrice, idOf, imageOf, inStock, ratingOf, reviewCountOf } from '../services/productService';

const money = (n) => `EGP ${Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 })}`;

export default function ProductCard({ product }) {
  const { isLoggedIn } = useAuth();
  const { refreshCart } = useCart();
  const wishlist = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();
  const [adding, setAdding] = useState(false);

  const id = idOf(product);
  const img = imageOf(product);
  const available = inStock(product);
  const price = Number(product.price) || 0;
  const final = effectivePrice(product);
  const discount = final < price ? Math.round(((price - final) / price) * 100) : 0;
  const rating = ratingOf(product);
  const liked = wishlist.has(id);

  const requireLogin = () => {
    toast.info('Please log in first.');
    navigate('/login', { state: { from: location } });
  };

  const handleAdd = async () => {
    if (!isLoggedIn) return requireLogin();
    setAdding(true);
    try {
      await addToCart(id);
      await refreshCart();
      toast.success('Added to cart');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setAdding(false);
    }
  };

  const handleHeart = async () => {
    if (!isLoggedIn) return requireLogin();
    try { await wishlist.toggle(id); } catch (err) { toast.error(getErrorMessage(err)); }
  };

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative">
        <Link to={`/products/${id}`} className="block aspect-[4/3] bg-surface-2">
          {img && (
            <img src={img} alt={product.name} loading="lazy"
              className={`h-full w-full object-contain p-4 ${available ? '' : 'opacity-50 grayscale'}`} />
          )}
        </Link>
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span className="rounded-full bg-accent/10 px-3 py-1 text-sm font-medium text-accent">{categoryKey(product)}</span>
          <div className="flex items-center gap-2">
            {discount > 0 && <span className="rounded-full bg-rose-500/10 px-3 py-1 text-sm font-semibold text-rose-500">-{discount}%</span>}
            <button onClick={handleHeart} aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
              className={`grid h-10 w-10 place-items-center rounded-full transition ${liked ? 'bg-rose-500/15 text-rose-500' : 'bg-surface/80 text-muted hover:text-rose-500'}`}>
              <Heart size={20} fill={liked ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
        {!available && (
          <span className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-500/15 px-3 py-1 text-sm font-medium text-rose-500">
            Out of Stock
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <Link to={`/products/${id}`} className="line-clamp-2 text-lg font-semibold text-fg hover:text-accent">{product.name}</Link>
        <div className="flex items-center gap-2 text-sm text-muted">
          <span className="flex">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star key={n} size={18} className={n <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'fill-slate-400/40 text-slate-400/40'} />
            ))}
          </span>
          ({reviewCountOf(product)})
        </div>
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="text-2xl font-bold text-accent">{money(final)}</span>
          {discount > 0 && <span className="text-sm text-muted line-through">{money(price)}</span>}
        </div>
        <button onClick={handleAdd} disabled={!available || adding}
          className="mt-auto flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 font-semibold text-accent-fg transition hover:opacity-90 disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-muted">
          <ShoppingCart size={20} />
          {!available ? 'Out of Stock' : adding ? 'Adding...' : 'Add to Cart'}
        </button>
      </div>
    </article>
  );
}
