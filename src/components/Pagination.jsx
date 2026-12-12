import { ChevronLeft, ChevronRight } from 'lucide-react';

const pageList = (page, total) => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const start = Math.max(2, page - 1);
  const end = Math.min(total - 1, page + 1);
  const list = [1];
  if (start > 2) list.push('…');
  for (let i = start; i <= end; i++) list.push(i);
  if (end < total - 1) list.push('…');
  list.push(total);
  return list;
};

const base = 'grid h-10 min-w-10 place-items-center rounded-xl px-3 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

// props: page (1-based), totalPages, onChange(page)
export default function Pagination({ page, totalPages, onChange }) {
  if (!totalPages || totalPages <= 1) return null;
  const arrow = `${base} border border-line bg-surface text-fg hover:border-accent/40 hover:text-accent active:scale-95 disabled:pointer-events-none disabled:opacity-40`;

  return (
    <nav className="flex items-center justify-center gap-2" aria-label="Pagination">
      <button type="button" className={`${arrow} gap-1`} disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
        <ChevronLeft size={18} /><span className="hidden pr-1 md:inline">Prev</span>
      </button>

      <span className="px-3 text-sm text-muted sm:hidden">
        Page <span className="font-semibold text-fg">{page}</span> of {totalPages}
      </span>

      <ul className="hidden items-center gap-1.5 sm:flex">
        {pageList(page, totalPages).map((n, i) => (
          <li key={`${n}-${i}`}>
            {n === '…' ? (
              <span className="grid h-10 w-8 place-items-center text-muted">…</span>
            ) : (
              <button type="button" onClick={() => onChange(n)} aria-current={n === page ? 'page' : undefined}
                className={`${base} ${n === page
                  ? 'bg-accent text-accent-fg shadow-md shadow-accent/25'
                  : 'text-fg-soft hover:bg-surface-2 hover:text-fg'}`}>
                {n}
              </button>
            )}
          </li>
        ))}
      </ul>

      <button type="button" className={`${arrow} gap-1`} disabled={page >= totalPages} onClick={() => onChange(page + 1)} aria-label="Next page">
        <span className="hidden pl-1 md:inline">Next</span><ChevronRight size={18} />
      </button>
    </nav>
  );
}
