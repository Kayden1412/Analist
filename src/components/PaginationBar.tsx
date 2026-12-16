import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationBarProps {
  currentPage: number;
  lastPage: number;
  hasNextPage: boolean;
  onPageChange: (page: number) => void;
}

export function PaginationBar({
  currentPage,
  lastPage,
  hasNextPage,
  onPageChange,
}: PaginationBarProps) {
  if (lastPage <= 1 && currentPage === 1 && !hasNextPage) {
    return null;
  }

  const effectiveLast = Math.max(lastPage, currentPage);
  const pages: (number | 'ellipsis')[] = [];

  if (effectiveLast <= 7) {
    for (let i = 1; i <= effectiveLast; i += 1) pages.push(i);
  } else {
    pages.push(1);
    if (currentPage > 3) pages.push('ellipsis');
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(effectiveLast - 1, currentPage + 1);
    for (let i = start; i <= end; i += 1) pages.push(i);
    if (currentPage < effectiveLast - 2) pages.push('ellipsis');
    pages.push(effectiveLast);
  }

  return (
    <nav
      aria-label="Pagination"
      className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5 dark:border-slate-800"
    >
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Page{' '}
        <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
          {currentPage}
        </span>{' '}
        of{' '}
        <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
          {effectiveLast}
        </span>
      </p>

      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Previous</span>
        </button>

        <div className="hidden items-center gap-1 sm:flex">
          {pages.map((p, idx) =>
            p === 'ellipsis' ? (
              <span key={`e-${idx}`} className="px-2 text-xs text-slate-400">
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                onClick={() => onPageChange(p)}
                className={`min-w-[32px] rounded-lg px-2.5 py-1.5 font-mono-tabular text-xs font-semibold transition-colors ${
                  p === currentPage
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {p}
              </button>
            )
          )}
        </div>

        <button
          type="button"
          disabled={!hasNextPage && currentPage >= effectiveLast}
          onClick={() => onPageChange(currentPage + 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <span>Next</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
