import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Loader2, MessageSquare, Send, Star, Trash2, User } from 'lucide-react';
import { toast } from 'react-toastify';
import { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { addProductReview, deleteProductReview, getProductReviews } from '../services/productService';

const RATING_LABELS = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
};

const reviewOwnerId = (r) => {
  if (!r?.user) return '';
  return typeof r.user === 'object' ? String(r.user._id || r.user.id || '') : String(r.user);
};

const formatDate = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export default function ProductReviews({
  productId,
  reviews = [],
  averageRating = 0,
  numReviews = 0,
  loading = false,
  onReviewsChange,
}) {
  const { isLoggedIn, user } = useAuth();
  const location = useLocation();

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [confirmId, setConfirmId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const currentUserId = String(user?._id || user?.id || '');
  const isAdmin = user?.role === 'admin';

  const hasUserReviewed = useMemo(() => {
    if (!currentUserId) return false;
    return reviews.some((r) => reviewOwnerId(r) === currentUserId);
  }, [reviews, currentUserId]);

  const breakdown = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach((r) => {
      const k = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 0)));
      if (counts[k] !== undefined) counts[k] += 1;
    });
    return counts;
  }, [reviews]);

  const activeStars = hoverRating || rating;
  const trimmedLen = comment.trim().length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (rating < 1 || rating > 5) {
      setFormError('Please select a star rating between 1 and 5.');
      return;
    }
    if (trimmedLen < 3) {
      setFormError('Please write at least 3 characters for your review.');
      return;
    }
    if (trimmedLen > 1000) {
      setFormError('Review comment cannot exceed 1000 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await addProductReview(productId, { rating, comment });
      toast.success(res.message || 'Review added successfully');
      setComment('');
      setRating(5);

      if (res.review?._id) {
        const created = {
          ...res.review,
          user: res.review.user || currentUserId,
          username: res.review.username || user?.username || user?.name || 'You',
          createdAt: res.review.createdAt || new Date().toISOString(),
        };
        const nextList = [created, ...reviews.filter((r) => (r._id || r.id) !== created._id)];
        onReviewsChange?.({
          reviews: nextList,
          averageRating: res.averageRating,
          numReviews: res.numReviews || nextList.length,
        });
      } else {
        const fresh = await getProductReviews(productId);
        onReviewsChange?.(fresh);
      }
    } catch (err) {
      const msg = getErrorMessage(err);
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId) => {
    setDeletingId(reviewId);
    try {
      const res = await deleteProductReview(productId, reviewId);
      const nextList = reviews.filter((r) => (r._id || r.id) !== reviewId);
      onReviewsChange?.({
        reviews: nextList,
        averageRating: res.averageRating,
        numReviews: res.numReviews ?? nextList.length,
      });
      setConfirmId(null);
      toast.success(res.message || 'Review deleted');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  const totalCount = numReviews || reviews.length;

  return (
    <div className="grid gap-8 lg:grid-cols-[320px_1fr] xl:gap-12">
      {/* Left : rate summary + write review */}
      <div className="space-y-6">
        {/* Rating summary */}
        <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className="text-4xl font-extrabold tracking-tight text-fg">
                {averageRating.toFixed(1)}
              </div>
              <div className="mt-1 flex justify-center gap-0.5" aria-label={`Average rating ${averageRating.toFixed(1)} out of 5`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    size={15}
                    className={n <= Math.round(averageRating) ? 'fill-amber-400 text-amber-400' : 'fill-muted/25 text-muted/25'}
                  />
                ))}
              </div>
              <p className="mt-1 text-xs text-muted">
                {totalCount} {totalCount === 1 ? 'review' : 'reviews'}
              </p>
            </div>

            <div className="flex-1 space-y-1.5 border-l border-line pl-4">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = breakdown[star];
                const pct = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
                return (
                  <div key={star} className="flex items-center gap-2 text-xs">
                    <span className="w-6 shrink-0 font-medium text-fg-soft">{star}★</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
                      <div
                        style={{ width: `${pct}%` }}
                        className="h-full rounded-full bg-amber-400 transition-all duration-300"
                      />
                    </div>
                    <span className="w-6 shrink-0 text-right tabular-nums text-muted">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Review form */}
        <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
          <h3 className="text-base font-bold text-fg">Write a Review</h3>

          {!isLoggedIn ? (
            <div className="mt-3 space-y-3">
              <p className="text-sm text-muted">
                Sign in to rate this product and share your experience with other shoppers.
              </p>
              <Link
                to="/login"
                state={{ from: location }}
                className="inline-flex h-10 w-full items-center justify-center rounded-xl bg-accent px-4 text-sm font-semibold text-accent-fg shadow-md shadow-accent/25 transition hover:bg-accent/90"
              >
                Sign in to Review
              </Link>
            </div>
          ) : hasUserReviewed ? (
            <p className="mt-2 rounded-xl border border-accent/20 bg-accent/10 px-3.5 py-3 text-sm text-accent">
              You’ve already reviewed this product. You can delete your review from the list if you’d like to write a new one.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
              <div>
                <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted">
                  Your Rating
                </span>
                <div
                  className="flex items-center gap-1"
                  onMouseLeave={() => setHoverRating(0)}
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      onMouseEnter={() => setHoverRating(n)}
                      aria-label={`Rate ${n} out of 5 stars`}
                      aria-pressed={rating === n}
                      className="rounded-lg p-1 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <Star
                        size={24}
                        className={
                          n <= activeStars
                            ? 'fill-amber-400 text-amber-400 transition-colors'
                            : 'fill-muted/20 text-muted/40 transition-colors'
                        }
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-semibold text-fg-soft">
                    {RATING_LABELS[activeStars]}
                  </span>
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="review-comment" className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Your Comment
                  </label>
                  <span className={`text-xs tabular-nums ${trimmedLen > 1000 ? 'text-rose-500' : 'text-muted'}`}>
                    {trimmedLen}/1000
                  </span>
                </div>
                <textarea
                  id="review-comment"
                  rows={4}
                  maxLength={1000}
                  value={comment}
                  onChange={(e) => {
                    setComment(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder="Share what you liked or disliked about this product..."
                  className="w-full resize-none rounded-xl border border-line bg-surface-2/50 px-3.5 py-2.5 text-sm text-fg placeholder:text-muted outline-none transition focus:border-accent focus:bg-surface focus:ring-4 focus:ring-accent/15"
                />
                {formError && <p role="alert" className="mt-1.5 text-xs font-medium text-rose-500">{formError}</p>}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 text-sm font-semibold text-accent-fg shadow-md shadow-accent/25 transition hover:bg-accent/90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <><Loader2 size={16} className="animate-spin" /> Submitting…</>
                ) : (
                  <><Send size={15} /> Submit Review</>
                )}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Right : Reviews list */}
      <div className="min-w-0">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-28 animate-pulse rounded-2xl border border-line bg-surface" />
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-surface/50 px-6 py-14 text-center">
            <div className="mb-3 grid h-12 w-12 place-items-center rounded-xl bg-accent/10 text-accent">
              <MessageSquare size={22} />
            </div>
            <h4 className="text-base font-bold text-fg">No reviews yet</h4>
            <p className="mt-1 max-w-xs text-sm text-muted">
              Be the first to rate this product and help other shoppers decide.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-line rounded-2xl border border-line bg-surface px-5 shadow-sm">
            {reviews.map((review, idx) => {
              const rId = review._id || review.id;
              const isOwn = Boolean(currentUserId && reviewOwnerId(review) === currentUserId);
              const canDelete = isOwn || isAdmin;
              const isConfirming = confirmId === rId;
              const isDeleting = deletingId === rId;
              const displayName = review.username || review.user?.username || 'Customer';

              return (
                <li key={rId || idx} className="py-5 first:pt-5 last:pb-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent/15 text-sm font-bold text-accent">
                        {displayName ? displayName.charAt(0).toUpperCase() : <User size={16} />}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-fg">{displayName}</span>
                          {isOwn && (
                            <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[11px] font-semibold text-accent">
                              You
                            </span>
                          )}
                        </div>
                        {review.createdAt && (
                          <p className="text-xs text-muted">{formatDate(review.createdAt)}</p>
                        )}
                      </div>
                    </div>

                    {canDelete && (
                      <div className="flex shrink-0 items-center gap-1.5">
                        {isConfirming ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleDelete(rId)}
                              disabled={isDeleting}
                              className="inline-flex h-8 items-center gap-1 rounded-lg bg-rose-600 px-2.5 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
                            >
                              {isDeleting ? <Loader2 size={13} className="animate-spin" /> : 'Delete'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmId(null)}
                              disabled={isDeleting}
                              className="h-8 rounded-lg border border-line px-2.5 text-xs font-medium text-fg-soft transition hover:bg-surface-2"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmId(rId)}
                            aria-label="Delete review"
                            title="Delete review"
                            className="grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-rose-500/10 hover:text-rose-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-3 pl-12">
                    <div className="flex items-center gap-0.5" aria-label={`Rated ${review.rating} out of 5`}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          size={14}
                          className={
                            n <= Math.round(Number(review.rating) || 0)
                              ? 'fill-amber-400 text-amber-400'
                              : 'fill-muted/25 text-muted/25'
                          }
                        />
                      ))}
                    </div>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-fg-soft">
                      {review.comment}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
