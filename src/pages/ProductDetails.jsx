import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  ImageOff,
  Loader2,
  Minus,
  Plus,
  ShoppingCart,
  Sparkles,
  Star,
  Tag,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { getErrorMessage } from '../api/axios';
import ErrorState from '../components/ErrorState';
import ProductReviews from '../components/ProductReviews';
import RelatedProducts from '../components/RelatedProducts';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { addToCart } from '../services/cartService';
import {
  brandOf,
  categoryLabel,
  effectivePrice,
  getProductById,
  getProductReviews,
  idOf,
  imagesOf,
  inStock,
  isFeatured,
  ratingOf,
  reviewCountOf,
  subcategoryOf,
} from '../services/productService';

const money = (n) => `EGP ${Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 })}`;

function ProductDetailsSkeleton() {
  const bar = 'animate-pulse rounded-xl bg-surface-2';
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6" aria-hidden="true">
      <div className={`${bar} mb-6 h-4 w-56`} />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
        <div className={`${bar} aspect-square w-full rounded-2xl`} />
        <div className="space-y-5">
          <div className="flex gap-2">
            <div className={`${bar} h-6 w-20 rounded-full`} />
            <div className={`${bar} h-6 w-24 rounded-full`} />
          </div>
          <div className={`${bar} h-9 w-3/4`} />
          <div className={`${bar} h-5 w-48`} />
          <div className={`${bar} h-10 w-56`} />
          <div className="flex gap-3 pt-2">
            <div className={`${bar} h-12 w-32`} />
            <div className={`${bar} h-12 flex-1`} />
            <div className={`${bar} h-12 w-12`} />
          </div>
          <div className="space-y-2 pt-2">
            <div className={`${bar} h-4 w-full`} />
            <div className={`${bar} h-4 w-5/6`} />
            <div className={`${bar} h-4 w-2/3`} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isLoggedIn } = useAuth();
  const { refreshCart } = useCart();
  const wishlist = useWishlist();

  const [product, setProduct] = useState(null);
  const [reviewsState, setReviewsState] = useState({ reviews: [], averageRating: 0, numReviews: 0 });
  const [loading, setLoading] = useState(true);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [wishBusy, setWishBusy] = useState(false);
  const [activeTab, setActiveTab] = useState('description');

  const tabsRef = useRef(null);
  const addedTimer = useRef();
  useEffect(() => () => clearTimeout(addedTimer.current), []);

  const loadProduct = useCallback(async (signal) => {
    setLoading(true);
    setReviewsLoading(true);
    setError('');
    setActiveImage(0);
    setQuantity(1);
    setActiveTab('description');

    try {
      const [prod, rev] = await Promise.all([
        getProductById(id, { signal }),
        getProductReviews(id, { signal }).catch(() => null),
      ]);
      if (signal?.aborted) return;

      setProduct(prod);
      if (rev) {
        setReviewsState(rev);
      } else {
        setReviewsState({
          reviews: Array.isArray(prod?.reviews) ? prod.reviews : [],
          averageRating: ratingOf(prod),
          numReviews: reviewCountOf(prod),
        });
      }
    } catch (err) {
      if (signal?.aborted || err?.code === 'ERR_CANCELED') return;
      setError(getErrorMessage(err));
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
        setReviewsLoading(false);
      }
    }
  }, [id]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const controller = new AbortController();
    loadProduct(controller.signal);
    return () => controller.abort();
  }, [loadProduct]);

  const requireLogin = () => {
    toast.info('Please log in first.');
    navigate('/login', { state: { from: location } });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bg">
        <ProductDetailsSkeleton />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-bg">
        <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6">
          <ErrorState
            message={error || 'Product not found.'}
            onRetry={() => loadProduct()}
          />
          <div className="mt-4 text-center">
            <Link to="/products" className="text-sm font-semibold text-accent hover:underline">
              ← Back to all products
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const productId = idOf(product);
  const images = imagesOf(product);
  const currentImg = images[activeImage] || images[0] || '';
  const available = inStock(product);
  const stockCount = Number(product.stock ?? product.quantity ?? 0);
  const maxQty = Math.min(100, Math.max(1, stockCount || 1));

  const price = Number(product.price) || 0;
  const final = effectivePrice(product);
  const discount = final < price ? Math.round(((price - final) / price) * 100) : 0;
  const savings = discount > 0 ? price - final : 0;

  const brand = brandOf(product);
  const rawCategory = String(product.category?.name ?? product.category ?? '').trim();
  const subcategory = subcategoryOf(product);
  const tags = Array.isArray(product.tags) ? product.tags.filter(Boolean) : [];
  const featured = isFeatured(product);
  const liked = wishlist.has(productId);

  const avgRating = reviewsState.averageRating;
  const totalReviews = reviewsState.numReviews;

  const handleAddToCart = async () => {
    if (!isLoggedIn) return requireLogin();
    setAdding(true);
    try {
      await addToCart(productId, quantity);
      await refreshCart();
      toast.success(`Added ${quantity > 1 ? `${quantity} items` : 'item'} to cart`);
      setAdded(true);
      clearTimeout(addedTimer.current);
      addedTimer.current = setTimeout(() => setAdded(false), 1800);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = async () => {
    if (!isLoggedIn) return requireLogin();
    if (wishBusy) return;
    setWishBusy(true);
    try {
      await wishlist.toggle(productId);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setWishBusy(false);
    }
  };

  const jumpToReviews = () => {
    setActiveTab('reviews');
    tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const stepImage = (dir) => {
    if (images.length <= 1) return;
    setActiveImage((i) => (i + dir + images.length) % images.length);
  };

  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto w-full max-w-7xl animate-fade-up px-4 pb-16 pt-6 sm:px-6 sm:pt-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted sm:text-sm">
          <Link to="/products" className="transition hover:text-accent">Shop</Link>
          {rawCategory && (
            <>
              <span>/</span>
              <Link
                to={`/products?category=${encodeURIComponent(rawCategory)}`}
                className="capitalize transition hover:text-accent"
              >
                {categoryLabel(rawCategory)}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="truncate font-medium text-fg">{product.name}</span>
        </nav>

        {/* Top 2-column layout */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Left: product images */}
          <div className="space-y-3">
            <div className="relative aspect-square overflow-hidden rounded-2xl border border-line bg-surface shadow-sm sm:aspect-[4/3] lg:aspect-square">
              {currentImg ? (
                <img
                  key={currentImg}
                  src={currentImg}
                  alt={product.name}
                  className={`h-full w-full object-contain p-5 transition duration-300 sm:p-8 ${available ? '' : 'opacity-75 grayscale'}`}
                />
              ) : (
                <div className="grid h-full w-full place-items-center text-muted/50">
                  <ImageOff size={48} strokeWidth={1.5} />
                </div>
              )}

              {/* Badges */}
              <div className="pointer-events-none absolute left-4 top-4 flex flex-col items-start gap-2">
                {discount > 0 && available && (
                  <span className="rounded-full bg-rose-500 px-3 py-1 text-xs font-bold text-white shadow-md shadow-rose-500/30">
                    -{discount}%
                  </span>
                )}
                {featured && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-fg shadow-md shadow-accent/30">
                    <Sparkles size={12} /> Featured
                  </span>
                )}
              </div>

              {/* pev / next arrows for multi-image (if applicable) */}
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => stepImage(-1)}
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-surface/85 text-fg shadow-md backdrop-blur transition hover:border-accent/40 hover:text-accent active:scale-95"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepImage(1)}
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-surface/85 text-fg shadow-md backdrop-blur transition hover:border-accent/40 hover:text-accent active:scale-95"
                  >
                    <ChevronRight size={20} />
                  </button>
                  <span className="absolute bottom-3 right-3 rounded-full bg-slate-900/75 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
                    {activeImage + 1} / {images.length}
                  </span>
                </>
              )}
            </div>

            {/* Thumbnail strip */}
            {images.length > 1 && (
              <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
                {images.map((url, idx) => {
                  const isActive = idx === activeImage;
                  return (
                    <button
                      key={`${url}-${idx}`}
                      type="button"
                      onClick={() => setActiveImage(idx)}
                      aria-label={`View image ${idx + 1}`}
                      aria-current={isActive ? 'true' : undefined}
                      className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-surface p-1.5 transition
                        ${isActive
                          ? 'border-accent ring-2 ring-accent/25'
                          : 'border-line opacity-70 hover:opacity-100'}`}
                    >
                      <img src={url} alt="" className="h-full w-full object-contain" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: product info */}
          <div className="flex flex-col space-y-5">
            {/* Brand & Category badges */}
            <div className="flex flex-wrap items-center gap-2">
              {brand && (
                <Link
                  to={`/products?brand=${encodeURIComponent(brand)}`}
                  className="rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold text-accent transition hover:bg-accent/25"
                >
                  {brand}
                </Link>
              )}
              {rawCategory && (
                <Link
                  to={`/products?category=${encodeURIComponent(rawCategory)}`}
                  className="rounded-full bg-surface-2 px-3 py-1 text-xs font-medium capitalize text-fg-soft transition hover:text-fg"
                >
                  {rawCategory}
                </Link>
              )}
              {subcategory && (
                <Link
                  to={`/products?category=${encodeURIComponent(rawCategory)}&subcategory=${encodeURIComponent(subcategory)}`}
                  className="rounded-full border border-line px-3 py-1 text-xs font-medium capitalize text-muted transition hover:border-accent/40 hover:text-fg"
                >
                  {subcategory}
                </Link>
              )}
            </div>

            {/* Product name */}
            <h1 className="text-2xl font-extrabold tracking-tight text-fg sm:text-3xl lg:text-4xl">
              {product.name}
            </h1>

            {/* Rating & Stock Status */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={jumpToReviews}
                className="group flex items-center gap-2 text-sm text-muted transition hover:text-fg"
              >
                <span className="flex items-center gap-0.5" aria-label={`Rated ${avgRating.toFixed(1)} out of 5`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      size={17}
                      className={
                        n <= Math.round(avgRating)
                          ? 'fill-amber-400 text-amber-400'
                          : 'fill-muted/25 text-muted/25'
                      }
                    />
                  ))}
                </span>
                <span className="font-semibold text-fg">{avgRating.toFixed(1)}</span>
                <span className="underline-offset-4 group-hover:underline">
                  ({totalReviews} {totalReviews === 1 ? 'review' : 'reviews'})
                </span>
              </button>

              {available ? (
                <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-500">
                  In Stock{stockCount > 0 ? ` (${stockCount} available)` : ''}
                </span>
              ) : (
                <span className="rounded-full bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-500">
                  Out of Stock
                </span>
              )}
            </div>

            {/* Price & Discount */}
            <div className="flex flex-wrap items-baseline gap-3 pt-1">
              <span className="text-3xl font-extrabold tracking-tight text-accent sm:text-4xl">
                {money(final)}
              </span>
              {discount > 0 && (
                <>
                  <span className="text-lg text-muted line-through">{money(price)}</span>
                  <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 text-xs font-bold text-rose-500">
                    -{discount}% · Save {money(savings)}
                  </span>
                </>
              )}
            </div>

            {/* Quantity & Add to Cart & Wishlist */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="inline-flex h-12 items-center rounded-xl border border-line bg-surface">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={!available || quantity <= 1}
                  aria-label="Decrease quantity"
                  className="grid h-full w-11 place-items-center text-fg-soft transition hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus size={16} />
                </button>
                <span
                  aria-live="polite"
                  className="min-w-10 text-center text-sm font-bold tabular-nums text-fg"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  disabled={!available || quantity >= maxQty}
                  aria-label="Increase quantity"
                  className="grid h-full w-11 place-items-center text-fg-soft transition hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus size={16} />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!available || adding}
                className={`flex h-12 min-w-[180px] flex-1 items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:active:scale-100
                  ${added
                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/25'
                    : 'bg-accent text-accent-fg shadow-lg shadow-accent/25 hover:bg-accent/90 disabled:bg-surface-2 disabled:text-muted disabled:shadow-none'}`}
              >
                {!available ? (
                  <><ShoppingCart size={18} /> Out of Stock</>
                ) : adding ? (
                  <><Loader2 size={18} className="animate-spin" /> Adding…</>
                ) : added ? (
                  <><Check size={18} /> Added to Cart</>
                ) : (
                  <><ShoppingCart size={18} /> Add to Cart</>
                )}
              </button>

              <button
                type="button"
                onClick={handleWishlist}
                disabled={wishBusy}
                aria-pressed={liked}
                aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
                className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl border transition-all duration-200 active:scale-90
                  ${liked
                    ? 'border-rose-500/30 bg-rose-500/15 text-rose-500'
                    : 'border-line bg-surface text-muted hover:border-rose-500/40 hover:text-rose-500'}`}
              >
                <Heart key={String(liked)} size={20} fill={liked ? 'currentColor' : 'none'} className={liked ? 'animate-pop' : ''} />
              </button>
            </div>

            {/* short description */}
            {product.shortDescription && (
              <p className="text-sm leading-relaxed text-fg-soft sm:text-base">
                {product.shortDescription}
              </p>
            )}

            {/* Metadata & Tags */}
            {(product.sku || tags.length > 0) && (
              <div className="space-y-3 border-t border-line pt-4 text-xs text-muted">
                {product.sku && (
                  <div className="flex items-center gap-2">
                    <span className="font-semibold uppercase tracking-wider">SKU:</span>
                    <span className="font-mono text-fg-soft">{product.sku}</span>
                  </div>
                )}

                {tags.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 font-semibold uppercase tracking-wider">Tags:</span>
                    {tags.map((t) => (
                      <Link
                        key={t}
                        to={`/products?tags=${encodeURIComponent(t)}`}
                        className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs font-medium text-fg-soft transition hover:border-accent/40 hover:text-accent"
                      >
                        <Tag size={11} className="opacity-70" /> {t}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Description & reviews */}
        <div ref={tabsRef} className="mt-12 scroll-mt-24">
          <div role="tablist" aria-label="Product details tabs" className="flex gap-6 border-b border-line">
            {[
              { id: 'description', label: 'Description' },
              { id: 'reviews', label: `Reviews (${totalReviews})` },
            ].map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative pb-3.5 text-sm font-semibold transition-colors sm:text-base
                    ${isSelected ? 'text-accent' : 'text-muted hover:text-fg'}`}
                >
                  {tab.label}
                  {isSelected && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-accent" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-6">
            {activeTab === 'description' ? (
              <div className="max-w-4xl space-y-6">
                <p className="whitespace-pre-line text-sm leading-7 text-fg-soft sm:text-base">
                  {product.description || product.shortDescription || 'No detailed description available.'}
                </p>

                {/* Quick summary */}
                <dl className="grid grid-cols-2 gap-4 rounded-2xl border border-line bg-surface p-5 text-sm sm:grid-cols-4">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Category</dt>
                    <dd className="mt-1 font-medium capitalize text-fg">{rawCategory || '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Subcategory</dt>
                    <dd className="mt-1 font-medium capitalize text-fg">{subcategory || '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Brand</dt>
                    <dd className="mt-1 font-medium text-fg">{brand || '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-muted">SKU</dt>
                    <dd className="mt-1 font-mono text-fg">{product.sku || '—'}</dd>
                  </div>
                </dl>
              </div>
            ) : (
              <ProductReviews
                productId={productId}
                reviews={reviewsState.reviews}
                averageRating={avgRating}
                numReviews={totalReviews}
                loading={reviewsLoading}
                onReviewsChange={setReviewsState}
              />
            )}
          </div>
        </div>

        {/* Related Products */}
        <RelatedProducts currentProduct={product} />
      </div>
    </div>
  );
}
