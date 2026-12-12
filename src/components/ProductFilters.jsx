import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Tag } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './dropdown-menu';

const heading = 'mb-2.5 block text-xs font-bold uppercase tracking-wider text-muted';
const triggerClass =
  'group flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3.5 text-left text-sm font-medium text-fg outline-none transition hover:border-accent/40 focus-visible:border-accent focus-visible:ring-4 focus-visible:ring-accent/15 data-[open]:border-accent data-[open]:ring-4 data-[open]:ring-accent/15';
const contentClass = 'z-[60] max-h-72';
const itemClass = 'flex items-center justify-between py-2 pl-3 pr-8';
const activeItemClass = 'bg-accent/10 font-semibold text-accent dark:bg-indigo-500/20 dark:text-indigo-300';
const priceField =
  'no-spin h-11 w-full rounded-xl border border-line bg-surface pl-12 pr-3 text-sm text-fg placeholder:text-muted outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15';

const matchOption = (options, current) => {
  if (!current) return '';
  const lowName = current.toLowerCase();
  return options.find((o) => o.value.toLowerCase() === lowName || o.key === lowName)?.value ?? current;
};

function FilterDropdown({ id, label, value, allLabel, allCount, options, onSelect }) {
  const wrapRef = useRef(null);
  const [menuWidth, setMenuWidth] = useState();

  const activeOption = options.find((o) => o.value === value);
  const displayLabel = value ? (activeOption?.label ?? value) : allLabel;
  const displayCount = value ? activeOption?.count : allCount;
  const hasCustomValue = Boolean(value && !activeOption);

  const handleOpenChange = (open) => {
    if (open && wrapRef.current) {
      setMenuWidth(wrapRef.current.offsetWidth);
    }
  };

  return (
    <section>
      <span id={id} className={heading}>{label}</span>
      <div ref={wrapRef}>
        <DropdownMenu onOpenChange={handleOpenChange}>
          <DropdownMenuTrigger aria-labelledby={id} className={triggerClass}>
            <span className="flex min-w-0 items-center gap-2">
              <span className="truncate">{displayLabel}</span>
              {typeof displayCount === 'number' && displayCount > 0 && (
                <span className="shrink-0 rounded-full bg-surface-2 px-2 py-0.5 text-xs tabular-nums text-muted">
                  {displayCount}
                </span>
              )}
            </span>
            <ChevronDown
              size={16}
              className="shrink-0 text-muted transition-transform duration-200 group-data-[open]:rotate-180"
            />
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="start"
            sideOffset={6}
            style={menuWidth ? { width: `${menuWidth}px` } : undefined}
            className={contentClass}
          >
            <DropdownMenuRadioGroup value={value} onValueChange={onSelect}>
              <DropdownMenuRadioItem
                value=""
                className={`${itemClass} ${value === '' ? activeItemClass : ''}`}
              >
                <span className="truncate">{allLabel}</span>
                {typeof allCount === 'number' && allCount > 0 && (
                  <span className="ml-2 shrink-0 text-xs tabular-nums text-muted">{allCount}</span>
                )}
              </DropdownMenuRadioItem>

              {(options.length > 0 || hasCustomValue) && <DropdownMenuSeparator />}

              {hasCustomValue && (
                <DropdownMenuRadioItem
                  value={value}
                  className={`${itemClass} ${activeItemClass}`}
                >
                  <span className="truncate">{value}</span>
                </DropdownMenuRadioItem>
              )}

              {options.map((opt) => {
                const selected = value === opt.value;
                return (
                  <DropdownMenuRadioItem
                    key={opt.key}
                    value={opt.value}
                    className={`${itemClass} ${selected ? activeItemClass : ''}`}
                  >
                    <span className="truncate">{opt.label}</span>
                    <span className="ml-2 shrink-0 text-xs tabular-nums text-muted">{opt.count}</span>
                  </DropdownMenuRadioItem>
                );
              })}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </section>
  );
}

export default function ProductFilters({
  idPrefix = 'filter',
  categories = [],
  subcategories = [],
  brands = [],
  availableTags = [],
  total = 0,
  category = '',
  subcategory = '',
  brand = '',
  minPrice = '',
  maxPrice = '',
  selectedTags = [],
  onChange,
  onClear,
  hasFilters,
}) {
  const [minDraft, setMinDraft] = useState(minPrice);
  const [maxDraft, setMaxDraft] = useState(maxPrice);

  useEffect(() => { setMinDraft(minPrice); }, [minPrice]);
  useEffect(() => { setMaxDraft(maxPrice); }, [maxPrice]);

  useEffect(() => {
    if (minDraft === minPrice && maxDraft === maxPrice) return undefined;
    const t = setTimeout(() => {
      const patch = {};
      if (minDraft !== minPrice) patch.minPrice = minDraft;
      if (maxDraft !== maxPrice) patch.maxPrice = maxDraft;
      if (Object.keys(patch).length > 0) onChange(patch);
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minDraft, maxDraft]);

  const catValue = matchOption(categories, category);
  const subValue = matchOption(subcategories, subcategory);
  const brandValue = matchOption(brands, brand);
  const badRange = minDraft !== '' && maxDraft !== '' && Number(minDraft) > Number(maxDraft);

  const selectedTagSet = new Set(selectedTags.map((t) => t.toLowerCase()));
  const toggleTag = (tagValue) => {
    const low = tagValue.toLowerCase();
    const next = selectedTagSet.has(low)
      ? selectedTags.filter((t) => t.toLowerCase() !== low)
      : [...selectedTags, tagValue];
    onChange({ tags: next.join(',') });
  };

  return (
    <div className="space-y-6">
      <FilterDropdown
        id={`${idPrefix}-category`}
        label="Category"
        value={catValue}
        allLabel="All Categories"
        allCount={total}
        options={categories}
        onSelect={(val) => onChange({ category: val, subcategory: '' })}
      />

      {(subcategories.length > 0 || subcategory) && (
        <FilterDropdown
          id={`${idPrefix}-subcategory`}
          label="Subcategory"
          value={subValue}
          allLabel="All Subcategories"
          options={subcategories}
          onSelect={(val) => onChange({ subcategory: val })}
        />
      )}

      {(brands.length > 0 || brand) && (
        <FilterDropdown
          id={`${idPrefix}-brand`}
          label="Brand"
          value={brandValue}
          allLabel="All Brands"
          options={brands}
          onSelect={(val) => onChange({ brand: val })}
        />
      )}

      {/* Price range */}
      <section>
        <h2 className={heading}>Price range</h2>
        <div className="grid grid-cols-2 gap-2">
          <label className="relative block">
            <span className="sr-only">Minimum price</span>
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted">EGP</span>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              placeholder="Min"
              value={minDraft}
              onChange={(e) => setMinDraft(e.target.value)}
              className={priceField}
            />
          </label>
          <label className="relative block">
            <span className="sr-only">Maximum price</span>
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted">EGP</span>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              placeholder="Max"
              value={maxDraft}
              onChange={(e) => setMaxDraft(e.target.value)}
              className={priceField}
            />
          </label>
        </div>
        {badRange && <p className="mt-2 text-xs text-rose-500">Min price is higher than max price.</p>}
      </section>

      {/* Tags */}
      {availableTags.length > 0 && (
        <section>
          <h2 className={heading}>Tags</h2>
          <div className="flex flex-wrap gap-1.5">
            {availableTags.slice(0, 18).map((t) => {
              const active = selectedTagSet.has(t.key);
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => toggleTag(t.value)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent
                    ${active
                      ? 'border-accent bg-accent text-accent-fg shadow-sm shadow-accent/25'
                      : 'border-line bg-surface-2/60 text-fg-soft hover:border-accent/40 hover:text-fg'}`}
                >
                  <Tag size={11} className="opacity-75" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={onClear}
        disabled={!hasFilters}
        className="w-full rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-fg-soft transition hover:border-accent/40 hover:text-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line disabled:hover:text-fg-soft"
      >
        Clear all filters
      </button>
    </div>
  );
}
