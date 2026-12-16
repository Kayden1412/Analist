import { ArrowDownWideNarrow, ArrowUpNarrowWide, LayoutGrid, List, SlidersHorizontal, Table2 } from 'lucide-react';
import {
  CATALOG_SORT_OPTIONS,
  RECOMMENDATION_SORT_OPTIONS,
  USER_LIST_SORT_OPTIONS,
} from '../constants/filters';
import type {
  AppSection,
  CatalogSortField,
  FilterState,
  RecommendationSortField,
  UserListSortField,
  ViewMode,
} from '../types/anilist';

interface SortToolbarProps {
  filters: FilterState;
  section: AppSection;
  viewMode: ViewMode;
  perPage: number;
  totalCount: number | null;
  activeFilterCount: number;
  onChangeFilters: (updater: (prev: FilterState) => FilterState) => void;
  onChangeViewMode: (mode: ViewMode) => void;
  onChangePerPage: (perPage: number) => void;
  onOpenMobileFilters: () => void;
}

export function SortToolbar({
  filters,
  section,
  viewMode,
  perPage,
  totalCount,
  activeFilterCount,
  onChangeFilters,
  onChangeViewMode,
  onChangePerPage,
  onOpenMobileFilters,
}: SortToolbarProps) {
  const catalogOptions = CATALOG_SORT_OPTIONS.filter((opt) => {
    if (opt.animeOnly && filters.type !== 'ANIME') return false;
    if (opt.mangaOnly && filters.type !== 'MANGA') return false;
    if (opt.searchOnly && !filters.search.trim()) return false;
    return true;
  });

  const isUserList = section === 'userlist';
  const isRecommendations = section === 'recommendations';

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileFilters}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 lg:hidden whitespace-nowrap shrink-0"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="font-mono-tabular text-blue-600 dark:text-blue-400">
              ({activeFilterCount})
            </span>
          )}
        </button>

        {totalCount !== null && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Showing{' '}
            <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
              {new Intl.NumberFormat('en-US').format(totalCount)}
            </span>{' '}
            {totalCount === 1 ? 'title' : 'titles'}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {/* Sort Selector */}
        <div className="flex items-center gap-1.5">
          <label
            htmlFor="sort-select"
            className="hidden text-xs font-medium text-slate-500 sm:inline dark:text-slate-400"
          >
            Sort:
          </label>
          {isUserList ? (
            <select
              id="sort-select"
              value={filters.userSortField}
              onChange={(e) =>
                onChangeFilters((prev) => ({
                  ...prev,
                  userSortField: e.target.value as UserListSortField,
                }))
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {USER_LIST_SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          ) : isRecommendations ? (
            <select
              id="sort-select"
              value={filters.recommendationSortField}
              onChange={(e) =>
                onChangeFilters((prev) => ({
                  ...prev,
                  recommendationSortField: e.target.value as RecommendationSortField,
                }))
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {RECOMMENDATION_SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          ) : (
            <select
              id="sort-select"
              value={filters.sortField}
              onChange={(e) =>
                onChangeFilters((prev) => ({
                  ...prev,
                  sortField: e.target.value as CatalogSortField,
                }))
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {catalogOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            disabled={!isUserList && !isRecommendations && filters.sortField === 'SEARCH_MATCH'}
            onClick={() =>
              onChangeFilters((prev) => ({
                ...prev,
                sortDirection: prev.sortDirection === 'DESC' ? 'ASC' : 'DESC',
              }))
            }
            title={
              filters.sortDirection === 'DESC'
                ? 'Descending (Highest / Newest)'
                : 'Ascending (Lowest / A-Z)'
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            {filters.sortDirection === 'DESC' ? (
              <>
                <ArrowDownWideNarrow className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span className="hidden sm:inline">Desc</span>
              </>
            ) : (
              <>
                <ArrowUpNarrowWide className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span className="hidden sm:inline">Asc</span>
              </>
            )}
          </button>
        </div>

        {/* Per page selector */}
        <select
          aria-label="Items per page"
          value={perPage}
          onChange={(e) => onChangePerPage(Number(e.target.value))}
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 tabular-nums focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value={25}>25 / page</option>
          <option value={50}>50 / page</option>
          <option value={75}>75 / page</option>
          <option value={100}>100 / page</option>
        </select>

        {/* View Mode Switcher */}
        <div
          role="group"
          aria-label="List view mode"
          className="flex items-center gap-0.5 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-800/80"
        >
          <button
            type="button"
            onClick={() => onChangeViewMode('grid')}
            aria-label="Grid View"
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              viewMode === 'grid'
                ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-900 dark:text-blue-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Grid</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeViewMode('list')}
            aria-label="List View"
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              viewMode === 'list'
                ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-900 dark:text-blue-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            <List className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">List</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeViewMode('table')}
            aria-label="Table View"
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              viewMode === 'table'
                ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-900 dark:text-blue-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Table</span>
          </button>
        </div>
      </div>
    </div>
  );
}
