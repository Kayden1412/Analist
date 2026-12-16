import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronUp, RotateCcw, Search, X } from 'lucide-react';
import {
  ANIME_FORMATS,
  COUNTRIES,
  MANGA_FORMATS,
  MEDIA_SEASONS,
  MEDIA_SOURCES,
  MEDIA_STATUSES,
  POPULAR_TAGS,
  USER_LIST_STATUSES,
} from '../constants/filters';
import { searchAniListStudios } from '../services/anilistApi';
import type {
  AppSection,
  CountryCode,
  FilterState,
  MediaFormat,
  MediaSeason,
  MediaSource,
  MediaStatus,
  MediaTag,
  MediaType,
  StudioFilterOption,
  UserListStatus,
} from '../types/anilist';

interface FilterSidebarProps {
  filters: FilterState;
  section: AppSection;
  genres: string[];
  tags: MediaTag[];
  studios: StudioFilterOption[];
  onChange: (updater: (prev: FilterState) => FilterState) => void;
  onReset: () => void;
  onCloseMobile?: () => void;
}

function FilterGroup({
  title,
  defaultOpen = true,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-slate-200 py-3 dark:border-slate-800">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between text-left text-sm font-semibold text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-slate-100"
      >
        <span>{title}</span>
        {open ? (
          <ChevronUp className="h-4 w-4 text-slate-400" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
        )}
      </button>
      {open && <div className="mt-2.5">{children}</div>}
    </div>
  );
}

function IncludeExcludeToggle({
  mode,
  includeCount,
  excludeCount,
  onChangeMode,
}: {
  mode: 'include' | 'exclude';
  includeCount: number;
  excludeCount: number;
  onChangeMode: (mode: 'include' | 'exclude') => void;
}) {
  return (
    <div className="mb-2.5 grid w-full grid-cols-2 gap-1 rounded-md bg-slate-200/70 p-0.5 dark:bg-slate-800/80">
      <button
        type="button"
        onClick={() => onChangeMode('include')}
        className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
          mode === 'include'
            ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-900 dark:text-blue-400'
            : 'text-slate-600 dark:text-slate-400'
        }`}
      >
        Include ({includeCount})
      </button>
      <button
        type="button"
        onClick={() => onChangeMode('exclude')}
        className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
          mode === 'exclude'
            ? 'bg-white text-rose-600 shadow-xs dark:bg-slate-900 dark:text-rose-400'
            : 'text-slate-600 dark:text-slate-400'
        }`}
      >
        Exclude ({excludeCount})
      </button>
    </div>
  );
}

export function FilterSidebar({
  filters,
  section,
  genres,
  tags,
  studios,
  onChange,
  onReset,
  onCloseMobile,
}: FilterSidebarProps) {
  const [userListMode, setUserListMode] = useState<'include' | 'exclude'>('include');
  const [formatMode, setFormatMode] = useState<'include' | 'exclude'>('include');
  const [statusMode, setStatusMode] = useState<'include' | 'exclude'>('include');
  const [countryMode, setCountryMode] = useState<'include' | 'exclude'>('include');
  const [genreMode, setGenreMode] = useState<'include' | 'exclude'>('include');
  const [tagMode, setTagMode] = useState<'include' | 'exclude'>('include');
  const [tagQuery, setTagQuery] = useState('');
  const [studioQuery, setStudioQuery] = useState('');
  const [studioResults, setStudioResults] = useState<StudioFilterOption[]>([]);
  const [studioSearching, setStudioSearching] = useState(false);

  useEffect(() => {
    const q = studioQuery.trim();
    if (!q) {
      setStudioResults([]);
      setStudioSearching(false);
      return;
    }
    const controller = new AbortController();
    setStudioSearching(true);
    const timer = setTimeout(() => {
      searchAniListStudios(q, controller.signal)
        .then((res) => {
          setStudioResults(res);
          setStudioSearching(false);
        })
        .catch(() => {
          setStudioSearching(false);
        });
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [studioQuery]);

  const displayedStudios = useMemo(() => {
    const base = studioQuery.trim() ? studioResults : studios;
    if (filters.studio && !base.some((s) => s.id === filters.studio?.id)) {
      return [filters.studio, ...base];
    }
    return base;
  }, [studioQuery, studioResults, studios, filters.studio]);

  const formatOptions = filters.type === 'ANIME' ? ANIME_FORMATS : MANGA_FORMATS;

  const toggleArrayItem = <T extends string>(arr: T[], item: T): T[] =>
    arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];

  const handleTypeSwitch = (newType: MediaType) => {
    if (newType === filters.type) return;
    onChange((prev) => ({
      ...prev,
      type: newType,
      formats: [],
      formatsExclude: [],
      season: newType === 'MANGA' ? '' : prev.season,
      year: newType === 'MANGA' ? '' : prev.year,
      studio: newType === 'MANGA' ? null : prev.studio,
      sortField:
        newType === 'MANGA' && (prev.sortField === 'EPISODES' || prev.sortField === 'DURATION')
          ? 'POPULARITY'
          : newType === 'ANIME' && (prev.sortField === 'CHAPTERS' || prev.sortField === 'VOLUMES')
          ? 'POPULARITY'
          : prev.sortField,
    }));
  };

  const handleGenreClick = (genre: string) => {
    onChange((prev) => {
      if (genreMode === 'include') {
        const exists = prev.genresInclude.includes(genre);
        return {
          ...prev,
          genresInclude: exists
            ? prev.genresInclude.filter((g) => g !== genre)
            : [...prev.genresInclude, genre],
          genresExclude: prev.genresExclude.filter((g) => g !== genre),
        };
      }
      const exists = prev.genresExclude.includes(genre);
      return {
        ...prev,
        genresExclude: exists
          ? prev.genresExclude.filter((g) => g !== genre)
          : [...prev.genresExclude, genre],
        genresInclude: prev.genresInclude.filter((g) => g !== genre),
      };
    });
  };

  const handleTagClick = (tagName: string) => {
    onChange((prev) => {
      if (tagMode === 'include') {
        const exists = prev.tagsInclude.includes(tagName);
        return {
          ...prev,
          tagsInclude: exists
            ? prev.tagsInclude.filter((t) => t !== tagName)
            : [...prev.tagsInclude, tagName],
          tagsExclude: prev.tagsExclude.filter((t) => t !== tagName),
        };
      }
      const exists = prev.tagsExclude.includes(tagName);
      return {
        ...prev,
        tagsExclude: exists
          ? prev.tagsExclude.filter((t) => t !== tagName)
          : [...prev.tagsExclude, tagName],
        tagsInclude: prev.tagsInclude.filter((t) => t !== tagName),
      };
    });
  };

  const displayedTags = useMemo(() => {
    const q = tagQuery.trim().toLowerCase();
    const baseTagNames =
      tags.length > 0 ? tags.map((t) => t.name) : POPULAR_TAGS;
    const baseSet = new Set(baseTagNames);
    const extraSelected = Array.from(
      new Set([...filters.tagsInclude, ...filters.tagsExclude])
    ).filter((t) => !baseSet.has(t));
    const allTagNames = [...extraSelected, ...baseTagNames];

    if (!q) {
      return allTagNames;
    }
    return allTagNames.filter((name) => name.toLowerCase().includes(q));
  }, [tagQuery, tags, filters.tagsInclude, filters.tagsExclude]);

  const currentYear = new Date().getFullYear() + 1;
  const years = useMemo(() => {
    const list: number[] = [];
    for (let y = currentYear; y >= 1960; y -= 1) {
      list.push(y);
    }
    return list;
  }, [currentYear]);

  return (
    <aside className="flex flex-col text-sm">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
          Filters
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close filter panel"
              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Media Type */}
      <div className="border-b border-slate-200 py-3 dark:border-slate-800">
        <label className="mb-2 block text-xs font-semibold text-slate-500 dark:text-slate-400">
          Media Type
        </label>
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-800/80">
          {(['ANIME', 'MANGA'] as MediaType[]).map((mediaType) => {
            const active = filters.type === mediaType;
            return (
              <button
                key={mediaType}
                type="button"
                onClick={() => handleTypeSwitch(mediaType)}
                className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-900 dark:text-blue-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {mediaType === 'ANIME' ? 'Anime' : 'Manga'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search Title */}
      <div className="border-b border-slate-200 py-3 dark:border-slate-800">
        <label
          htmlFor="filter-search"
          className="mb-2 block text-xs font-semibold text-slate-500 dark:text-slate-400"
        >
          Search Title
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="filter-search"
            type="text"
            value={filters.search}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                search: e.target.value,
                sortField:
                  e.target.value.trim() && prev.sortField === 'POPULARITY'
                    ? 'SEARCH_MATCH'
                    : !e.target.value.trim() && prev.sortField === 'SEARCH_MATCH'
                    ? 'POPULARITY'
                    : prev.sortField,
              }))
            }
            placeholder="Romaji, English, or Native..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-8 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() =>
                onChange((prev) => ({
                  ...prev,
                  search: '',
                  sortField: prev.sortField === 'SEARCH_MATCH' ? 'POPULARITY' : prev.sortField,
                }))
              }
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* User List Status (only in User List mode) */}
      {section === 'userlist' && (
        <FilterGroup title="List Status" defaultOpen>
          <IncludeExcludeToggle
            mode={userListMode}
            includeCount={filters.userListStatuses.length}
            excludeCount={filters.userListStatusesExclude.length}
            onChangeMode={setUserListMode}
          />
          <div className="flex flex-wrap gap-1.5">
            {USER_LIST_STATUSES.map((st) => {
              const isIncluded = filters.userListStatuses.includes(st.value);
              const isExcluded = filters.userListStatusesExclude.includes(st.value);
              return (
                <button
                  key={st.value}
                  type="button"
                  onClick={() =>
                    onChange((prev) => {
                      if (userListMode === 'include') {
                        const exists = prev.userListStatuses.includes(st.value);
                        return {
                          ...prev,
                          userListStatuses: exists
                            ? prev.userListStatuses.filter((x) => x !== st.value)
                            : [...prev.userListStatuses, st.value],
                          userListStatusesExclude: prev.userListStatusesExclude.filter(
                            (x) => x !== st.value
                          ),
                        };
                      }
                      const exists = prev.userListStatusesExclude.includes(st.value);
                      return {
                        ...prev,
                        userListStatusesExclude: exists
                          ? prev.userListStatusesExclude.filter((x) => x !== st.value)
                          : [...prev.userListStatusesExclude, st.value],
                        userListStatuses: prev.userListStatuses.filter((x) => x !== st.value),
                      };
                    })
                  }
                  className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    isIncluded
                      ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                      : isExcluded
                      ? 'border-rose-600 bg-rose-600 text-white dark:border-rose-500 dark:bg-rose-500'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  {isIncluded && <Check className="h-3 w-3" aria-hidden="true" />}
                  {isExcluded && <X className="h-3 w-3" aria-hidden="true" />}
                  <span>{st.label}</span>
                </button>
              );
            })}
          </div>
        </FilterGroup>
      )}

      {/* Format */}
      <FilterGroup title="Format" defaultOpen>
        <IncludeExcludeToggle
          mode={formatMode}
          includeCount={filters.formats.length}
          excludeCount={filters.formatsExclude.length}
          onChangeMode={setFormatMode}
        />
        <div className="flex flex-wrap gap-1.5">
          {formatOptions.map((fmt) => {
            const isIncluded = filters.formats.includes(fmt.value);
            const isExcluded = filters.formatsExclude.includes(fmt.value);
            return (
              <button
                key={fmt.value}
                type="button"
                onClick={() =>
                  onChange((prev) => {
                    if (formatMode === 'include') {
                      const exists = prev.formats.includes(fmt.value);
                      return {
                        ...prev,
                        formats: exists
                          ? prev.formats.filter((x) => x !== fmt.value)
                          : [...prev.formats, fmt.value],
                        formatsExclude: prev.formatsExclude.filter((x) => x !== fmt.value),
                      };
                    }
                    const exists = prev.formatsExclude.includes(fmt.value);
                    return {
                      ...prev,
                      formatsExclude: exists
                        ? prev.formatsExclude.filter((x) => x !== fmt.value)
                        : [...prev.formatsExclude, fmt.value],
                      formats: prev.formats.filter((x) => x !== fmt.value),
                    };
                  })
                }
                className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  isIncluded
                    ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                    : isExcluded
                    ? 'border-rose-600 bg-rose-600 text-white dark:border-rose-500 dark:bg-rose-500'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-600'
                }`}
              >
                {isIncluded && <Check className="h-3 w-3" aria-hidden="true" />}
                {isExcluded && <X className="h-3 w-3" aria-hidden="true" />}
                <span>{fmt.label}</span>
              </button>
            );
          })}
        </div>
      </FilterGroup>

      {/* Release Status */}
      <FilterGroup title="Airing / Release Status" defaultOpen>
        <IncludeExcludeToggle
          mode={statusMode}
          includeCount={filters.statuses.length}
          excludeCount={filters.statusesExclude.length}
          onChangeMode={setStatusMode}
        />
        <div className="flex flex-wrap gap-1.5">
          {MEDIA_STATUSES.map((st) => {
            const isIncluded = filters.statuses.includes(st.value);
            const isExcluded = filters.statusesExclude.includes(st.value);
            return (
              <button
                key={st.value}
                type="button"
                onClick={() =>
                  onChange((prev) => {
                    if (statusMode === 'include') {
                      const exists = prev.statuses.includes(st.value);
                      return {
                        ...prev,
                        statuses: exists
                          ? prev.statuses.filter((x) => x !== st.value)
                          : [...prev.statuses, st.value],
                        statusesExclude: prev.statusesExclude.filter((x) => x !== st.value),
                      };
                    }
                    const exists = prev.statusesExclude.includes(st.value);
                    return {
                      ...prev,
                      statusesExclude: exists
                        ? prev.statusesExclude.filter((x) => x !== st.value)
                        : [...prev.statusesExclude, st.value],
                      statuses: prev.statuses.filter((x) => x !== st.value),
                    };
                  })
                }
                className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  isIncluded
                    ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                    : isExcluded
                    ? 'border-rose-600 bg-rose-600 text-white dark:border-rose-500 dark:bg-rose-500'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-600'
                }`}
              >
                {isIncluded && <Check className="h-3 w-3" aria-hidden="true" />}
                {isExcluded && <X className="h-3 w-3" aria-hidden="true" />}
                <span>{st.label}</span>
              </button>
            );
          })}
        </div>
      </FilterGroup>

      {/* Season & Year */}
      <FilterGroup title="Season & Year" defaultOpen>
        <div className="space-y-3">
          {filters.type === 'ANIME' && (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="filter-season"
                  className="mb-1 block text-xs text-slate-500 dark:text-slate-400"
                >
                  Season
                </label>
                <select
                  id="filter-season"
                  value={filters.season}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      season: e.target.value as MediaSeason | '',
                      yearFrom: '',
                      yearTo: '',
                    }))
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="">All Seasons</option>
                  {MEDIA_SEASONS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="filter-year"
                  className="mb-1 block text-xs text-slate-500 dark:text-slate-400"
                >
                  Season Year
                </label>
                <select
                  id="filter-year"
                  value={filters.year}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      year: e.target.value,
                      yearFrom: '',
                      yearTo: '',
                    }))
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="">All Years</option>
                  {years.map((yr) => (
                    <option key={yr} value={String(yr)}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div>
            <span className="mb-1 block text-xs text-slate-500 dark:text-slate-400">
              Release Year Range
            </span>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={1940}
                max={currentYear}
                placeholder="From (e.g. 2015)"
                value={filters.yearFrom}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    yearFrom: e.target.value,
                    year: '',
                  }))
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <input
                type="number"
                min={1940}
                max={currentYear}
                placeholder="To (e.g. 2026)"
                value={filters.yearTo}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    yearTo: e.target.value,
                    year: '',
                  }))
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
        </div>
      </FilterGroup>

      {/* Genre Include / Exclude */}
      <FilterGroup title="Genres" defaultOpen>
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="grid w-full grid-cols-2 gap-1 rounded-md bg-slate-200/70 p-0.5 dark:bg-slate-800/80">
            <button
              type="button"
              onClick={() => setGenreMode('include')}
              className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                genreMode === 'include'
                  ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-900 dark:text-blue-400'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Include ({filters.genresInclude.length})
            </button>
            <button
              type="button"
              onClick={() => setGenreMode('exclude')}
              className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                genreMode === 'exclude'
                  ? 'bg-white text-rose-600 shadow-xs dark:bg-slate-900 dark:text-rose-400'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Exclude ({filters.genresExclude.length})
            </button>
          </div>
        </div>
        <div className="flex max-h-56 flex-wrap gap-1.5 overflow-y-auto pr-1 custom-scrollbar">
          {genres.map((genre) => {
            const isIncluded = filters.genresInclude.includes(genre);
            const isExcluded = filters.genresExclude.includes(genre);
            return (
              <button
                key={genre}
                type="button"
                onClick={() => handleGenreClick(genre)}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  isIncluded
                    ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                    : isExcluded
                    ? 'border-rose-600 bg-rose-600 text-white dark:border-rose-500 dark:bg-rose-500'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-600'
                }`}
              >
                {isIncluded && <Check className="h-3 w-3" aria-hidden="true" />}
                {isExcluded && <X className="h-3 w-3" aria-hidden="true" />}
                <span>{genre}</span>
              </button>
            );
          })}
        </div>
      </FilterGroup>

      {/* AniList Tags */}
      <FilterGroup title="Themes & Tags" defaultOpen={false}>
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-1 rounded-md bg-slate-200/70 p-0.5 dark:bg-slate-800/80">
            <button
              type="button"
              onClick={() => setTagMode('include')}
              className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                tagMode === 'include'
                  ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-900 dark:text-blue-400'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Include ({filters.tagsInclude.length})
            </button>
            <button
              type="button"
              onClick={() => setTagMode('exclude')}
              className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                tagMode === 'exclude'
                  ? 'bg-white text-rose-600 shadow-xs dark:bg-slate-900 dark:text-rose-400'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Exclude ({filters.tagsExclude.length})
            </button>
          </div>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={tagQuery}
              onChange={(e) => setTagQuery(e.target.value)}
              placeholder="Search 300+ tags (e.g. Isekai)..."
              aria-label="Search themes and tags"
              className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pr-7 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            {tagQuery && (
              <button
                type="button"
                onClick={() => setTagQuery('')}
                aria-label="Clear tag search"
                className="absolute top-1/2 right-2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>
          {displayedTags.length === 0 ? (
            <p className="text-xs text-slate-400">No tags found.</p>
          ) : (
            <div className="flex max-h-64 flex-wrap gap-1.5 overflow-y-auto pr-1 custom-scrollbar">
              {displayedTags.map((tagName) => {
                const isIncluded = filters.tagsInclude.includes(tagName);
                const isExcluded = filters.tagsExclude.includes(tagName);
                return (
                  <button
                    key={tagName}
                    type="button"
                    onClick={() => handleTagClick(tagName)}
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      isIncluded
                        ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                        : isExcluded
                        ? 'border-rose-600 bg-rose-600 text-white dark:border-rose-500 dark:bg-rose-500'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    {isIncluded && <Check className="h-3 w-3" aria-hidden="true" />}
                    {isExcluded && <X className="h-3 w-3" aria-hidden="true" />}
                    <span>{tagName}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </FilterGroup>

      {/* Score Range */}
      <FilterGroup title="Community Score" defaultOpen>
        <div className="space-y-3">
          <div>
            <div className="mb-1 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
              <span>Min Score</span>
              <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
                {filters.minScore > 0 ? `${filters.minScore}%` : 'All'}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={95}
              step={5}
              value={filters.minScore}
              onChange={(e) => {
                const val = Number(e.target.value);
                onChange((prev) => ({
                  ...prev,
                  minScore: val,
                  maxScore: Math.max(prev.maxScore, val),
                }));
              }}
              className="w-full accent-blue-600"
            />
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
              <span>Max Score</span>
              <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
                {filters.maxScore}%
              </span>
            </div>
            <input
              type="range"
              min={20}
              max={100}
              step={5}
              value={filters.maxScore}
              onChange={(e) => {
                const val = Number(e.target.value);
                onChange((prev) => ({
                  ...prev,
                  maxScore: val,
                  minScore: Math.min(prev.minScore, val),
                }));
              }}
              className="w-full accent-blue-600"
            />
          </div>
        </div>
      </FilterGroup>

      {/* Episode / Chapter Count */}
      <FilterGroup
        title={filters.type === 'ANIME' ? 'Episode Count' : 'Chapter Count'}
        defaultOpen={false}
      >
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={1}
            placeholder="Min"
            value={filters.minLength}
            onChange={(e) => onChange((prev) => ({ ...prev, minLength: e.target.value }))}
            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
          <input
            type="number"
            min={1}
            placeholder="Max"
            value={filters.maxLength}
            onChange={(e) => onChange((prev) => ({ ...prev, maxLength: e.target.value }))}
            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
      </FilterGroup>

      {/* Country of Origin */}
      <FilterGroup title="Country of Origin" defaultOpen={false}>
        <IncludeExcludeToggle
          mode={countryMode}
          includeCount={filters.countriesInclude.length}
          excludeCount={filters.countriesExclude.length}
          onChangeMode={setCountryMode}
        />
        <div className="flex flex-wrap gap-1.5">
          {COUNTRIES.map((c) => {
            const isIncluded = filters.countriesInclude.includes(c.value);
            const isExcluded = filters.countriesExclude.includes(c.value);
            return (
              <button
                key={c.value}
                type="button"
                onClick={() =>
                  onChange((prev) => {
                    if (countryMode === 'include') {
                      const exists = prev.countriesInclude.includes(c.value);
                      return {
                        ...prev,
                        countriesInclude: exists
                          ? prev.countriesInclude.filter((x) => x !== c.value)
                          : [...prev.countriesInclude, c.value],
                        countriesExclude: prev.countriesExclude.filter((x) => x !== c.value),
                      };
                    }
                    const exists = prev.countriesExclude.includes(c.value);
                    return {
                      ...prev,
                      countriesExclude: exists
                        ? prev.countriesExclude.filter((x) => x !== c.value)
                        : [...prev.countriesExclude, c.value],
                      countriesInclude: prev.countriesInclude.filter((x) => x !== c.value),
                    };
                  })
                }
                className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  isIncluded
                    ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                    : isExcluded
                    ? 'border-rose-600 bg-rose-600 text-white dark:border-rose-500 dark:bg-rose-500'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-600'
                }`}
              >
                {isIncluded && <Check className="h-3 w-3" aria-hidden="true" />}
                {isExcluded && <X className="h-3 w-3" aria-hidden="true" />}
                <span>{c.label}</span>
              </button>
            );
          })}
        </div>
      </FilterGroup>

      {/* Animation Studio (Anime) */}
      {filters.type === 'ANIME' && (
        <FilterGroup title="Animation Studio" defaultOpen>
          <div className="space-y-2.5">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={studioQuery}
                onChange={(e) => setStudioQuery(e.target.value)}
                placeholder="Search studio (e.g. Kyoto Animation)..."
                aria-label="Search animation studio"
                className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pr-7 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              {studioQuery && (
                <button
                  type="button"
                  onClick={() => setStudioQuery('')}
                  aria-label="Clear studio search"
                  className="absolute top-1/2 right-2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
            </div>

            {studioSearching ? (
              <p className="text-xs text-slate-400">Searching studios...</p>
            ) : displayedStudios.length === 0 ? (
              <p className="text-xs text-slate-400">
                {studioQuery.trim() ? 'No studios found.' : 'Loading studios...'}
              </p>
            ) : (
              <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto pr-1 custom-scrollbar">
                {displayedStudios.map((studio) => {
                  const active = filters.studio?.id === studio.id;
                  return (
                    <button
                      key={studio.id}
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          studio: prev.studio?.id === studio.id ? null : studio,
                        }))
                      }
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-600'
                      }`}
                    >
                      {active && <Check className="h-3 w-3" aria-hidden="true" />}
                      <span>{studio.name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </FilterGroup>
      )}

      {/* Source Material */}
      <FilterGroup title="Source Material" defaultOpen={false}>
        <div className="flex flex-wrap gap-1.5">
          {MEDIA_SOURCES.map((src) => {
            const active = filters.sources.includes(src.value);
            return (
              <button
                key={src.value}
                type="button"
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    sources: toggleArrayItem<MediaSource>(prev.sources, src.value),
                  }))
                }
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-600'
                }`}
              >
                {src.label}
              </button>
            );
          })}
        </div>
      </FilterGroup>
    </aside>
  );
}
