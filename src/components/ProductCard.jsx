import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { Check, Heart, ImageOff, Loader2, ShoppingCart, Star } from 'lucide-react';
import { toast } from 'react-toastify';
import { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { addToCart } from '../services/cartService';
import { categoryKey, effectivePrice, idOf, imageOf, inStock, ratingOf, reviewCountOf } from '../services/productService';

const money = (n) => `EGP ${Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 })}`;

/*
  Card colours. Each entry = light theme (default) + "theme-dark:" overrides,
  applied when the Navbar switches the site to dark mode.
  Light: white card, slate text, indigo accent.
  Dark:  deep navy card, soft slate text, brighter indigo accent with a subtle glow.
*/
const c = {
  card: 'bg-white ring-slate-200/80 shadow-slate-200/60 hover:ring-indigo-300 hover:shadow-indigo-500/10 theme-dark:bg-[#0F172A] theme-dark:ring-white/10 theme-dark:shadow-black/40 theme-dark:hover:ring-indigo-400/50 theme-dark:hover:shadow-indigo-500/20',
  media: 'bg-slate-100 theme-dark:bg-slate-800',
  shimmer: 'via-slate-200/70 theme-dark:via-white/10',
  placeholderIcon: 'text-slate-300 theme-dark:text-slate-600',
  category: 'text-indigo-600 theme-dark:text-indigo-300',
  name: 'text-slate-900 hover:text-indigo-600 theme-dark:text-slate-100 theme-dark:hover:text-indigo-300',
  muted: 'text-slate-500 theme-dark:text-slate-400',
  ratingValue: 'text-slate-700 theme-dark:text-slate-200',
  starEmpty: 'fill-slate-200 text-slate-200 theme-dark:fill-slate-700 theme-dark:text-slate-700',
  price: 'text-slate-900 theme-dark:text-white',
  oldPrice: 'text-slate-400 theme-dark:text-slate-500',
  divider: 'border-slate-100 theme-dark:border-white/10',
  button: 'bg-indigo-600 text-white hover:bg-indigo-500 hover:shadow-indigo-600/30 disabled:bg-slate-100 disabled:text-slate-400 theme-dark:bg-indigo-500 theme-dark:hover:bg-indigo-400 theme-dark:hover:shadow-indigo-500/30 theme-dark:disabled:bg-slate-800 theme-dark:disabled:text-slate-500',
  heart: 'bg-white/90 text-slate-500 ring-slate-200 hover:text-rose-500 theme-dark:bg-slate-900/70 theme-dark:text-slate-300 theme-dark:ring-white/15 theme-dark:hover:text-rose-400',
  heartOn: 'bg-rose-50 text-rose-500 ring-rose-200 theme-dark:bg-rose-500/20 theme-dark:text-rose-400 theme-dark:ring-rose-400/30',
  focus: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white theme-dark:focus-visible:ring-indigo-400 theme-dark:focus-visible:ring-offset-[#0F172A]',
};

// Image takes the top part of the card: square on phones, 4:3 from "sm" up (about half the card)
const mediaShape = 'relative aspect-square w-full overflow-hidden sm:aspect-[4/3]';
const shimmer = 'absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent to-transparent bg-[length:200%_100%]';

// props: product, index (optional, used to stagger the entry animation)
export default function ProductCard({ product, index = 0 }) {
  const { isLoggedIn } = useAuth();
  const { refreshCart } = useCart();
  const wishlist = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();

  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [wishBusy, setWishBusy] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const addedTimer = useRef();

  useEffect(() => () => clearTimeout(addedTimer.current), []);

  const id = idOf(product);
  const url = `/products/${id}`;
  const img = imageOf(product);
  const showImg = img && !imgFailed;
  const available = inStock(product);
  const price = Number(product.price) || 0;
  const final = effectivePrice(product);
  const discount = final < price ? Math.round(((price - final) / price) * 100) : 0;
  const rating = ratingOf(product);
  const reviews = reviewCountOf(product);
  const category = categoryKey(product);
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
      setAdded(true);
      clearTimeout(addedTimer.current);
      addedTimer.current = setTimeout(() => setAdded(false), 1800);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setAdding(false);
    }
  };

  const handleHeart = async () => {
    if (!isLoggedIn) return requireLogin();
    if (wishBusy) return;
    setWishBusy(true);
    try { await wishlist.toggle(id); } catch (err) { toast.error(getErrorMessage(err)); } finally { setWishBusy(false); }
  };

  return (
    // ring (box-shadow) instead of border, so the image sits flush with the card's top edges
    <article
      style={{ animationDelay: `${Math.min(index, 11) * 40}ms` }}
      className={`group relative flex h-full animate-fade-up flex-col overflow-hidden rounded-2xl shadow-md ring-1 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl motion-reduce:animate-none motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${c.card}`}
    >
      {/* Image: fills the top of the card edge to edge */}
      <div className={`${mediaShape} ${c.media}`}>
        <Link to={url} tabIndex={-1} aria-hidden="true" className="absolute inset-0 block">
          {showImg && !imgLoaded && <div className={`${shimmer} ${c.shimmer}`} />}
          {showImg ? (
            <img
              src={img}
              alt={product.name}
              loading="lazy"
              decoding="async"
              onLoad={() => setImgLoaded(true)}
              onError={() => setImgFailed(true)}
              className={`absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100
                ${imgLoaded ? 'opacity-100' : 'opacity-0'} ${available ? '' : 'grayscale'}`}
            />
          ) : (
            <div className={`grid h-full w-full place-items-center ${c.placeholderIcon}`}>
              <ImageOff size={36} strokeWidth={1.5} />
            </div>
          )}
          {/* Soft fade at the bottom of the image, blends it into the card body */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/15 to-transparent theme-dark:from-black/40" />
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col items-start gap-1.5 sm:left-3 sm:top-3">
          {discount > 0 && available && (
            <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[11px] font-bold text-white shadow-md shadow-rose-500/30 sm:px-2.5 sm:text-xs">
              -{discount}%
            </span>
          )}
          {!available && (
            <span className="rounded-full bg-slate-900/80 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur sm:px-2.5 sm:text-xs">
              Sold out
            </span>
          )}
        </div>

        {/* Wishlist */}
        <button
          type="button"
          onClick={handleHeart}
          disabled={wishBusy}
          aria-pressed={liked}
          aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute right-2.5 top-2.5 grid h-9 w-9 place-items-center rounded-full shadow-md ring-1 backdrop-blur-md transition-all duration-200 active:scale-90 sm:right-3 sm:top-3 sm:h-10 sm:w-10 ${c.focus} ${liked ? c.heartOn : c.heart}`}
        >
          <Heart key={String(liked)} size={18} fill={liked ? 'currentColor' : 'none'} className={liked ? 'animate-pop' : ''} />
        </button>
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        {category && (
          <span className={`truncate text-[11px] font-semibold uppercase tracking-wider ${c.category}`}>{category}</span>
        )}

        <Link
          to={url}
          title={product.name}
          className={`mt-1 line-clamp-2 min-h-[2.5rem] rounded text-sm font-semibold leading-5 transition-colors sm:min-h-[3rem] sm:text-base sm:leading-6 ${c.name} ${c.focus}`}
        >
          {product.name}
        </Link>

        <div className={`mb-3 mt-2 flex items-center gap-1.5 text-xs ${c.muted}`}>
          {reviews > 0 || rating > 0 ? (
            <>
              <span className="flex" aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} size={13} className={n <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : c.starEmpty} />
                ))}
              </span>
              <span className={`font-medium ${c.ratingValue}`}>{rating.toFixed(1)}</span>
              <span className="hidden min-[400px]:inline">({reviews})</span>
            </>
          ) : (
            <span>No reviews yet</span>
          )}
        </div>

        <div className={`mt-auto border-t pt-3 ${c.divider}`}>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className={`text-base font-bold tracking-tight sm:text-lg ${c.price}`}>{money(final)}</span>
            {discount > 0 && <span className={`text-xs line-through ${c.oldPrice}`}>{money(price)}</span>}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={!available || adding}
            className={`mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all duration-200 active:scale-[0.97] disabled:cursor-not-allowed disabled:shadow-none disabled:active:scale-100 sm:h-11 ${c.focus}
              ${added ? 'bg-emerald-500 text-white' : `hover:shadow-lg ${c.button}`}`}
          >
            {!available ? (
              'Sold out'
            ) : adding ? (
              <><Loader2 size={18} className="animate-spin" /> Adding…</>
            ) : added ? (
              <><Check size={18} /> Added</>
            ) : (
              <>
                <ShoppingCart size={18} />
                <span className="sm:hidden">Add</span>
                <span className="hidden sm:inline">Add to cart</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

// Placeholder with the same shape and theme colours as the card, shown while products load
export function ProductCardSkeleton() {
  const bar = 'rounded-md bg-slate-100 theme-dark:bg-slate-800';
  return (
    <div className={`flex h-full flex-col overflow-hidden rounded-2xl shadow-md ring-1 ${c.card}`} aria-hidden="true">
      <div className={`${mediaShape} ${c.media}`}>
        <div className={`${shimmer} ${c.shimmer}`} />
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-3 sm:p-4">
        <div className={`${bar} h-3 w-1/3`} />
        <div className={`${bar} h-4 w-full`} />
        <div className={`${bar} h-4 w-2/3`} />
        <div className={`${bar} h-3 w-1/2`} />
        <div className={`${bar} mt-2 h-5 w-2/5`} />
        <div className={`${bar} mt-1 h-10 rounded-xl sm:h-11`} />
      </div>
    </div>
  );
}
