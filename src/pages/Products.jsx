import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown, Loader2, PackageSearch, Search, SlidersHorizontal, X } from 'lucide-react';
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard';
import ProductFilters from '../components/ProductFilters';
import Pagination from '../components/Pagination';
import ErrorState from '../components/ErrorState';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '../components/dropdown-menu';
import useProducts from '../hooks/useProducts';
import { categoryKey, effectivePrice, ratingOf } from '../services/productService';
import useProductSearch from '../hooks/useProductSearch';
import { buildSubcategories, categoryLabel } from '../services/productService';

const PAGE_SIZE = 12;
const SORTS = [
  { value: '', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'oldest', label: 'Oldest' },
];

export default function Products() {
  const { products: allProducts, categories, brands, tags: availableTags, reload: reloadCatalog } = useProducts();
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  const topRef = useRef(null);


  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  const control = `h-12 rounded-2xl border border-line ${isDark ? "bg-[#162036] border-slate-700/80 text-slate-100" : "bg-surface text-fg"} text-sm shadow-sm outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15`;
  const grid = 'grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 2xl:grid-cols-4';

  const search = params.get('search') || '';
  const category = params.get('category') || '';
  const subcategory = params.get('subcategory') || '';
  const brand = params.get('brand') || '';
  const tagsParam = params.get('tags') || '';
  const minPrice = params.get('minPrice') || params.get('min') || '';
  const maxPrice = params.get('maxPrice') || params.get('max') || '';
  const sort = params.get('sort') || '';
  const page = Math.max(1, Number(params.get('page')) || 1);

  const selectedTags = useMemo(
    () => tagsParam.split(',').map((t) => t.trim()).filter(Boolean),
    [tagsParam]
  );

  const subcategories = useMemo(
    () => buildSubcategories(allProducts, category),
    [allProducts, category]
  );

  // Debouncing input changes to avoid excessive URL updates and API calls
  const update = (patch) => {
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if ('minPrice' in patch) next.delete('min');
      if ('maxPrice' in patch) next.delete('max');
      Object.entries(patch).forEach(([k, v]) => (v === '' || v == null ? next.delete(k) : next.set(k, String(v))));
      if (!('page' in patch)) next.delete('page');
      return next;
    }, { replace: true });
  };

  const clearAll = () => {
    setQuery('');
    setParams({}, { replace: true });
  };

  // Debounced search input state
  const [query, setQuery] = useState(search);
  useEffect(() => { setQuery(search); }, [search]);
  useEffect(() => {
    if (query === search) return undefined;
    const t = setTimeout(() => update({ search: query.trim() ? query.trim() : '' }), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  useEffect(() => {
    if (!filtersOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setFiltersOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [filtersOpen]);

  // search query object based on URL params
  const searchQuery = useMemo(() => ({
    search: search || undefined,
    category: category || undefined,
    subcategory: subcategory || undefined,
    brand: brand || undefined,
    tags: selectedTags.length > 0 ? selectedTags.join(',') : undefined,
    minPrice: minPrice !== '' ? Number(minPrice) : undefined,
    maxPrice: maxPrice !== '' ? Number(maxPrice) : undefined,
    sort: sort || undefined,
    page,
    limit: PAGE_SIZE,
  }), [search, category, subcategory, brand, selectedTags, minPrice, maxPrice, sort, page]);

  const {
    products: visible,
    total,
    totalPages,
    currentPage,
    loading,
    initialLoading,
    error,
    reload: reloadSearch,
  } = useProductSearch(searchQuery);

  const reload = () => {
    reloadSearch();
    if (allProducts.length === 0) reloadCatalog();
  };

  const from = (currentPage - 1) * PAGE_SIZE;

  const removeTag = (tag) => {
    const next = selectedTags.filter((t) => t.toLowerCase() !== tag.toLowerCase());
    update({ tags: next.join(',') });
  };

  // Removable chips for active filters
  const chips = [
    search && { key: 'search', label: `“${search}”`, clear: () => { setQuery(''); update({ search: '' }); } },
    category && { key: 'category', label: categoryLabel(category), clear: () => update({ category: '', subcategory: '' }) },
    subcategory && { key: 'subcategory', label: categoryLabel(subcategory), clear: () => update({ subcategory: '' }) },
    brand && { key: 'brand', label: brand, clear: () => update({ brand: '' }) },
    (minPrice || maxPrice) && {
      key: 'price',
      label: `EGP ${minPrice || 0} – ${maxPrice || '∞'}`,
      clear: () => update({ minPrice: '', maxPrice: '' }),
    },
    ...selectedTags.map((t) => ({
      key: `tag-${t}`,
      label: `#${t}`,
      clear: () => removeTag(t),
    })),
  ].filter(Boolean);

  const hasFilters = chips.length > 0 || Boolean(sort);

  const goToPage = (n) => {
    update({ page: n === 1 ? '' : n });
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const filterProps = {
    categories,
    subcategories,
    brands,
    availableTags,
    total: allProducts.length,
    category,
    subcategory,
    brand,
    minPrice,
    maxPrice,
    selectedTags,
    onChange: update,
    onClear: clearAll,
    hasFilters,
  };

  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto w-full max-w-[1600px] px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
        {/* Header */}
        <header className="mb-6 sm:mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Seven Store</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-fg sm:text-4xl">
            {category ? categoryLabel(category) : 'All Products'}
          </h1>
          <p className="mt-2 text-sm text-muted sm:text-base">
            {initialLoading ? 'Loading products…' : 'Discover quality products, curated for you.'}
          </p>
        </header>

        {/* Toolbar */}
        <div ref={topRef} className="scroll-mt-24 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="relative flex-1">
              <span className="sr-only">Search products</span>
              <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products, brands, descriptions…"
                className={`${control} w-full pl-11 pr-10 placeholder:text-muted [&::-webkit-search-cancel-button]:hidden`}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => { setQuery(''); update({ search: '' }); }}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-muted transition hover:bg-surface-2 hover:text-fg"
                >
                  <X size={16} />
                </button>
              )}
            </label>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setFiltersOpen(true)}
                className={`${control} relative flex flex-1 items-center justify-center gap-2 px-4 font-semibold hover:border-accent/40 lg:hidden`}
              >
                <SlidersHorizontal size={18} /> Filters
                {chips.length > 0 && (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-xs font-bold text-accent-fg">
                    {chips.length}
                  </span>
                )}
              </button>

              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label="Sort products"
                  className={`${control} group flex flex-1 items-center justify-between gap-2 px-4 font-medium hover:border-accent/40 data-[open]:border-accent data-[open]:ring-4 data-[open]:ring-accent/15 sm:w-56 sm:flex-none`}
                >
                  <span className="truncate">
                    {SORTS.find((s) => s.value === sort)?.label ?? SORTS[0].label}
                  </span>
                  <ChevronDown
                    size={18}
                    className="shrink-0 text-muted transition-transform duration-200 group-data-[open]:rotate-180"
                  />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" sideOffset={6} className="z-[60] w-56">
                  <DropdownMenuRadioGroup value={sort} onValueChange={(val) => update({ sort: val })}>
                    {SORTS.map((s) => (
                      <DropdownMenuRadioItem
                        key={s.value || 'default'}
                        value={s.value}
                        className={`py-2 pl-3 pr-8 ${sort === s.value ? 'bg-accent/10 font-semibold text-accent bg-indigo-500/20 text-indigo-300' : ''}`}
                      >
                        {s.label}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-8 lg:mt-8 lg:grid-cols-[270px_1fr] xl:gap-10">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 rounded-2xl border border-line bg-surface p-5 shadow-sm">
              <ProductFilters idPrefix="sidebar" {...filterProps} />
            </div>
          </aside>

          <section aria-live="polite" className="min-w-0">
            {/* Result summary + active filters */}
            {!initialLoading && !error && (
              <div className="mb-5 flex flex-wrap items-center gap-2">
                <p className="mr-2 flex items-center gap-2 text-sm text-muted">
                  {loading && <Loader2 size={15} className="animate-spin text-accent" />}
                  {total === 0 ? 'No results' : (
                    <>Showing <span className="font-semibold text-fg">{from + 1}–{from + visible.length}</span> of{' '}
                      <span className="font-semibold text-fg">{total}</span> products</>
                  )}
                </p>
                {chips.map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    onClick={c.clear}
                    className="group inline-flex items-center gap-1.5 rounded-full border border-accent/20 bg-accent/10 py-1 pl-3 pr-2 text-xs font-medium text-accent transition hover:bg-accent/15"
                  >
                    {c.label}
                    <X size={14} className="opacity-70 transition group-hover:opacity-100" />
                  </button>
                ))}
                {chips.length > 1 && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="text-xs font-semibold text-muted underline-offset-4 hover:text-fg hover:underline"
                  >
                    Clear all
                  </button>
                )}
              </div>
            )}

            {initialLoading ? (
              <div className={grid}>
                {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
              </div>
            ) : error ? (
              <ErrorState message={error} onRetry={reload} />
            ) : visible.length === 0 ? (
              <div className="flex flex-col items-center rounded-3xl border border-dashed border-line bg-surface/50 px-6 py-16 text-center sm:py-24">
                <div className="mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-accent/10 text-accent">
                  <PackageSearch size={30} />
                </div>
                <h2 className="text-lg font-bold text-fg">No products found</h2>
                <p className="mt-1 max-w-sm text-sm text-muted">
                  Try a different search term or adjust your filters to find what you’re looking for.
                </p>
                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="mt-6 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-fg shadow-md shadow-accent/25 transition hover:bg-accent/90 active:scale-95"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <>
                <div
                  key={`${currentPage}-${sort}-${category}-${subcategory}-${brand}-${tagsParam}`}
                  className={`${grid} transition-opacity duration-200 ${loading ? 'pointer-events-none opacity-60' : 'opacity-100'}`}
                >
                  {visible.map((p, i) => <ProductCard key={p._id || p.id} product={p} index={i} />)}
                </div>
                <div className="mt-10 sm:mt-14">
                  <Pagination page={currentPage} totalPages={totalPages} onChange={goToPage} />
                </div>
              </>
            )}
          </section>
        </div>
      </div>

      {/* Mobile / tablet filter */}
      <div className={`fixed inset-0 z-50 transition-[visibility] duration-300 lg:hidden ${filtersOpen ? 'visible' : 'invisible'}`}>
        <div
          onClick={() => setFiltersOpen(false)}
          className={`absolute inset-0 bg-slate-950/50 backdrop-blur-sm transition-opacity duration-300 ${filtersOpen ? 'opacity-100' : 'opacity-0'}`}
        />
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Filters"
          className={`absolute inset-x-0 bottom-0 flex max-h-[85vh] flex-col rounded-t-3xl border-t border-line bg-surface shadow-2xl transition-transform duration-300 ease-out
            sm:inset-y-0 sm:left-auto sm:right-0 sm:max-h-none sm:w-96 sm:rounded-none sm:border-l sm:border-t-0
            ${filtersOpen ? 'translate-y-0 sm:translate-x-0' : 'translate-y-full sm:translate-x-full sm:translate-y-0'}`}
        >
          <div className="mx-auto mt-3 h-1.5 w-12 rounded-full bg-line sm:hidden" />
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="text-lg font-bold text-fg">Filters</h2>
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              aria-label="Close filters"
              className="grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-surface-2 hover:text-fg"
            >
              <X size={20} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-6">
            <ProductFilters idPrefix="drawer" {...filterProps} />
          </div>
          <div className="border-t border-line p-4">
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              className="h-12 w-full rounded-xl bg-accent font-semibold text-accent-fg shadow-md shadow-accent/25 transition hover:bg-accent/90 active:scale-[0.98]"
            >
              {loading ? 'Updating…' : `Show ${total} ${total === 1 ? 'product' : 'products'}`}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
