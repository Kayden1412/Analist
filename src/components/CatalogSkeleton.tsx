import type { ViewMode } from '../types/anilist';

interface CatalogSkeletonProps {
  viewMode: ViewMode;
  count?: number;
}

export function CatalogSkeleton({ viewMode, count = 15 }: CatalogSkeletonProps) {
  if (viewMode === 'table') {
    return (
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="h-3 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        </div>
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {Array.from({ length: 10 }).map((_, idx) => (
            <div key={idx} className="flex items-center gap-4 px-4 py-2.5">
              <div className="h-9 w-7 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-3.5 w-1/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
              <div className="ml-auto h-3.5 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (viewMode === 'list') {
    return (
      <div className="divide-y divide-slate-200 border-t border-b border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className="flex items-start gap-4 px-4 py-3.5">
            <div className="h-20 w-14 shrink-0 animate-pulse rounded-md bg-slate-200 dark:bg-slate-800" />
            <div className="flex-1 space-y-2 py-1">
              <div className="h-4 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-3 w-1/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-3 w-2/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-3.5 gap-y-5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="flex flex-col">
          <div className="aspect-[5/7] w-full animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="mt-2.5 h-4 w-4/5 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-1.5 h-3 w-3/5 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        </div>
      ))}
    </div>
  );
}
