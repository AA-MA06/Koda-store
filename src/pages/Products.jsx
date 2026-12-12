import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';
import useProducts from '../hooks/useProducts';
import { categoryKey, effectivePrice, ratingOf } from '../services/productService';

const PAGE_SIZE = 12;
const SORTS = [
  { value: '', label: 'Default' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
];

const field = 'w-full rounded-xl border border-line bg-surface px-4 py-3 text-fg placeholder:text-muted outline-none focus:border-accent';

export default function Products() {
  const { products, categories, loading, error, reload } = useProducts();
  const [params, setParams] = useSearchParams();

  const search = params.get('search') || '';
  const category = (params.get('category') || '').toLowerCase();
  const min = params.get('min') || '';
  const max = params.get('max') || '';
  const sort = params.get('sort') || '';
  const page = Number(params.get('page')) || 1;

  // Filters live in the URL, so links from Home and the Navbar search work
  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v === '' || v == null ? next.delete(k) : next.set(k, String(v))));
    if (!('page' in patch)) next.delete('page');
    setParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      const price = effectivePrice(p);
      const text = `${p.name} ${p.brand?.name ?? p.brand ?? ''} ${categoryKey(p)} ${p.shortDescription ?? ''}`.toLowerCase();
      return (!category || categoryKey(p) === category)
        && (!q || text.includes(q))
        && (min === '' || price >= Number(min))
        && (max === '' || price <= Number(max));
    });
    const sorters = {
      newest: (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
      'price-asc': (a, b) => effectivePrice(a) - effectivePrice(b),
      'price-desc': (a, b) => effectivePrice(b) - effectivePrice(a),
      rating: (a, b) => ratingOf(b) - ratingOf(a),
    };
    return sorters[sort] ? [...list].sort(sorters[sort]) : list;
  }, [products, search, category, min, max, sort]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const hasFilters = search || category || min || max || sort;

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-8 px-4 py-8 sm:px-6">
      <div className="relative">
        <Search size={22} className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-muted" />
        <input value={search} onChange={(e) => update({ search: e.target.value })} placeholder="Search products..."
          className={`${field} rounded-2xl py-4 pl-14 text-lg`} />
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="space-y-8">
          <section>
            <h2 className="mb-4 text-xl font-bold text-fg">Category</h2>
            <div className="space-y-3">
              {[{ key: '', label: 'All' }, ...categories].map((c) => (
                <label key={c.key} className="flex cursor-pointer items-center gap-3 text-fg">
                  <input type="radio" name="category" checked={category === c.key} onChange={() => update({ category: c.key })}
                    className="h-4 w-4 accent-[rgb(var(--accent))]" />
                  {c.label}
                </label>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-xl font-bold text-fg">Price Range</h2>
            <div className="grid grid-cols-2 gap-3">
              <input type="number" min="0" placeholder="Min" value={min} onChange={(e) => update({ min: e.target.value })} className={field} />
              <input type="number" min="0" placeholder="Max" value={max} onChange={(e) => update({ max: e.target.value })} className={field} />
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-xl font-bold text-fg">Sort By</h2>
            <select value={sort} onChange={(e) => update({ sort: e.target.value })} className={field}>
              {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </section>

          <button onClick={() => setParams({}, { replace: true })} disabled={!hasFilters}
            className="w-full rounded-xl border border-accent px-4 py-3 font-medium text-accent transition hover:bg-accent/10 disabled:cursor-not-allowed disabled:opacity-40">
            Clear All Filters
          </button>
        </aside>

        <section>
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-[430px] animate-pulse rounded-2xl bg-surface-2" />)}
            </div>
          ) : error ? (
            <div role="alert" className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-8 text-center text-rose-500">
              <p>{error}</p>
              <button onClick={reload} className="mt-3 font-semibold underline">Try again</button>
            </div>
          ) : visible.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line p-16 text-center text-muted">
              <p className="text-lg">No products match your filters.</p>
              {hasFilters && <button onClick={() => setParams({}, { replace: true })} className="mt-3 font-semibold text-accent underline">Clear filters</button>}
            </div>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {visible.map((p) => <ProductCard key={p._id || p.id} product={p} />)}
              </div>
              <div className="mt-10">
                <Pagination page={page} totalPages={totalPages} onChange={(n) => update({ page: n })} />
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
