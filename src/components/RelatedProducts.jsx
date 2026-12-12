import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard, { ProductCardSkeleton } from './ProductCard';
import { categoryKey, idOf, searchProducts } from '../services/productService';

/*
  Related Products horizontal carousel.
  Fetches related items from GET /products/search (same category, falling back to popular items).
*/
export default function RelatedProducts({ currentProduct }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const scrollerRef = useRef(null);

  const currentId = idOf(currentProduct);
  const category = String(currentProduct?.category?.name ?? currentProduct?.category ?? '').trim();

  useEffect(() => {
    if (!currentId) return undefined;
    const controller = new AbortController();
    setLoading(true);

    (async () => {
      try {
        const res = await searchProducts(
          { category: category || undefined, limit: 9 },
          { signal: controller.signal }
        );
        let list = res.products.filter((p) => idOf(p) !== currentId);

        if (list.length === 0 && category) {
          const fallback = await searchProducts({ sort: 'popular', limit: 9 }, { signal: controller.signal });
          list = fallback.products.filter((p) => idOf(p) !== currentId);
        }

        setItems(list.slice(0, 8));
      } catch (err) {
        if (!controller.signal.aborted && err?.code !== 'ERR_CANCELED') {
          setItems([]);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();

    return () => controller.abort();
  }, [currentId, category]);

  const scrollBy = (dir) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  if (!loading && items.length === 0) return null;

  return (
    <section className="mt-14 border-t border-line pt-10">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-fg sm:text-2xl">
            Related Products
          </h2>
          {categoryKey(currentProduct) && (
            <p className="mt-1 text-sm text-muted">
              More products in <span className="capitalize">{categoryKey(currentProduct)}</span>
            </p>
          )}
        </div>

        {!loading && items.length > 0 && (
          <div className="hidden items-center gap-1.5 sm:flex">
            <button
              type="button"
              onClick={() => scrollBy(-1)}
              aria-label="Scroll related products left"
              className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface text-fg-soft transition hover:border-accent/40 hover:text-accent active:scale-95"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(1)}
              aria-label="Scroll related products right"
              className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface text-fg-soft transition hover:border-accent/40 hover:text-accent active:scale-95"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => <ProductCardSkeleton key={i} />)}
        </div>
      ) : (
        <div
          ref={scrollerRef}
          className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6"
        >
          {items.map((p, i) => (
            <div key={idOf(p)} className="w-[240px] shrink-0 snap-start sm:w-[280px]">
              <ProductCard product={p} index={i} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
