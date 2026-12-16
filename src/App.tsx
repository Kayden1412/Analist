import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, Bookmark, Moon, RotateCcw, Sun, UserSearch, X } from 'lucide-react';
import { ActiveFiltersBar } from './components/ActiveFiltersBar';
import { CatalogSkeleton } from './components/CatalogSkeleton';
import { FilterSidebar } from './components/FilterSidebar';
import { MediaDetailModal } from './components/MediaDetailModal';
import { MediaGrid, type DisplayMediaItem } from './components/MediaGrid';
import { MediaList } from './components/MediaList';
import { MediaTable } from './components/MediaTable';
import { PaginationBar } from './components/PaginationBar';
import { RecommendationsHeader } from './components/RecommendationsHeader';
import { SortToolbar } from './components/SortToolbar';
import { UserListLookup } from './components/UserListLookup';
import {
  DEFAULT_GENRES,
  INITIAL_FILTERS,
  getCurrentAnimeSeason,
} from './constants/filters';
import {
  fetchAniListMetadata,
  fetchCatalogMedia,
  fetchMediaDetail,
  fetchRecommendationsForUser,
  fetchUserMediaList,
} from './services/anilistApi';
import type {
  AniListMedia,
  AniListUserProfile,
  AppSection,
  CatalogSortField,
  FilterState,
  MediaTag,
  PageInfo,
  RecommendationItem,
  RecommendationSortField,
  StudioFilterOption,
  UserListEntry,
  UserListSortField,
  ViewMode,
} from './types/anilist';
import { formatSeason } from './utils/formatters';
import {
  filterAndSortRecommendations,
  filterAndSortUserEntries,
  matchesMediaFilters,
  sortMediaLocally,
} from './utils/localFilterSort';

const STORAGE_THEME_KEY = 'anikatalog_theme';
const STORAGE_SAVED_KEY = 'anikatalog_saved';
const STORAGE_VIEW_KEY = 'anikatalog_view';

function loadSavedMedia(): AniListMedia[] {
  try {
    const raw = localStorage.getItem(STORAGE_SAVED_KEY);
    return raw ? (JSON.parse(raw) as AniListMedia[]) : [];
  } catch {
    return [];
  }
}

function loadInitialTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore storage errors
  }
  return 'light';
}

function loadInitialView(): ViewMode {
  try {
    const saved = localStorage.getItem(STORAGE_VIEW_KEY);
    if (saved === 'grid' || saved === 'list' || saved === 'table') return saved;
  } catch {
    // ignore
  }
  return 'grid';
}

function loadInitialUserFromUrl(): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const u = params.get('user')?.trim();
    return u ? u : null;
  } catch {
    return null;
  }
}

export default function App() {
  const initialUrlUser = useMemo(() => loadInitialUserFromUrl(), []);
  const [theme, setTheme] = useState<'light' | 'dark'>(loadInitialTheme);
  const [section, setSection] = useState<AppSection>(initialUrlUser ? 'userlist' : 'catalog');
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>(loadInitialView);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(25);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [quickUsername, setQuickUsername] = useState('');

  // Metadata
  const [genres, setGenres] = useState<string[]>(DEFAULT_GENRES);
  const [tags, setTags] = useState<MediaTag[]>([]);
  const [studios, setStudios] = useState<StudioFilterOption[]>([]);

  // Catalog state
  const [catalogMedia, setCatalogMedia] = useState<AniListMedia[]>([]);
  const [pageInfo, setPageInfo] = useState<PageInfo>({
    total: 0,
    perPage: 25,
    currentPage: 1,
    lastPage: 1,
    hasNextPage: false,
  });
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  // User list state
  const [activeUsername, setActiveUsername] = useState(initialUrlUser || 'Josh');
  const [userProfile, setUserProfile] = useState<AniListUserProfile | null>(null);
  const [userEntries, setUserEntries] = useState<UserListEntry[]>([]);
  const [userLoading, setUserLoading] = useState(false);
  const [userError, setUserError] = useState<string | null>(null);

  // Recommendations state
  const [recommendations, setRecommendations] = useState<RecommendationItem[]>([]);
  const [recTopGenres, setRecTopGenres] = useState<string[]>([]);
  const [recSeedNames, setRecSeedNames] = useState<string[]>([]);
  const [recLoading, setRecLoading] = useState(false);
  const [recError, setRecError] = useState<string | null>(null);
  const [recTick, setRecTick] = useState(0);

  // Saved bookmarks
  const [savedMedia, setSavedMedia] = useState<AniListMedia[]>(loadSavedMedia);

  // Detail modal
  const [selectedMedia, setSelectedMedia] = useState<AniListMedia | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_VIEW_KEY, viewMode);
    } catch {
      // ignore
    }
  }, [viewMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedMedia));
    } catch {
      // ignore
    }
  }, [savedMedia]);

  // Fetch AniList genres, tags & popular studios metadata once
  useEffect(() => {
    fetchAniListMetadata().then((meta) => {
      if (meta.genres.length) setGenres(meta.genres);
      if (meta.tags.length) setTags(meta.tags);
      if (meta.studios.length) setStudios(meta.studios);
    });
  }, []);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 350);
    return () => clearTimeout(timer);
  }, [filters.search]);

  // Effective catalog filter object with debounced search
  const effectiveCatalogFilters = useMemo<FilterState>(
    () => ({
      ...filters,
      search: debouncedSearch,
    }),
    [filters, debouncedSearch]
  );

  // Reset to page 1 when filters change
  const updateFilters = useCallback((updater: (prev: FilterState) => FilterState) => {
    setFilters(updater);
    setPage(1);
  }, []);

  // Fetch Catalog when in catalog or seasonal section
  useEffect(() => {
    if (section !== 'catalog' && section !== 'seasonal') return;

    const controller = new AbortController();
    setCatalogLoading(true);
    setCatalogError(null);

    fetchCatalogMedia(effectiveCatalogFilters, page, perPage, controller.signal)
      .then((res) => {
        setCatalogMedia(res.media);
        setPageInfo(res.pageInfo);
        setCatalogLoading(false);
      })
      .catch((err: Error) => {
        if (err.name === 'AbortError') return;
        setCatalogError(err.message || 'Failed to load AniList catalog.');
        setCatalogLoading(false);
      });

    return () => controller.abort();
  }, [section, effectiveCatalogFilters, page, perPage, reloadTick]);

  // Fetch User List when in userlist section
  const loadUserList = useCallback(
    (username: string, mediaType: FilterState['type']) => {
      const controller = new AbortController();
      setUserLoading(true);
      setUserError(null);

      fetchUserMediaList(username, mediaType, controller.signal)
        .then((res) => {
          setUserProfile(res.user);
          setUserEntries(res.entries);
          setActiveUsername(res.user.name);
          setUserLoading(false);
        })
        .catch((err: Error) => {
          if (err.name === 'AbortError') return;
          setUserError(err.message || 'Failed to load AniList user list.');
          setUserProfile(null);
          setUserEntries([]);
          setUserLoading(false);
        });

      return () => controller.abort();
    },
    []
  );

  useEffect(() => {
    if (section !== 'userlist' && section !== 'recommendations') return;
    return loadUserList(activeUsername, filters.type);
  }, [section, activeUsername, filters.type, loadUserList]);

  // Compute recommendations whenever in recommendations section and userEntries update
  useEffect(() => {
    if (section !== 'recommendations') return;
    if (userLoading) return;
    if (userError) {
      setRecError(userError);
      setRecommendations([]);
      setRecLoading(false);
      return;
    }
    if (userEntries.length === 0) {
      setRecommendations([]);
      setRecTopGenres([]);
      setRecSeedNames([]);
      setRecError(null);
      setRecLoading(false);
      return;
    }

    const controller = new AbortController();
    setRecLoading(true);
    setRecError(null);

    fetchRecommendationsForUser(userEntries, filters.type, controller.signal)
      .then((res) => {
        setRecommendations(res.recommendations);
        setRecTopGenres(res.topGenres);
        setRecSeedNames(res.seedNames);
        setRecLoading(false);
      })
      .catch((err: Error) => {
        if (err.name === 'AbortError') return;
        setRecError(err.message || 'Failed to generate recommendations from user list.');
        setRecLoading(false);
      });

    return () => controller.abort();
  }, [section, userEntries, userLoading, userError, filters.type, recTick]);

  // Sync ?user= query parameter cleanly
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      if ((section === 'userlist' || section === 'recommendations') && activeUsername.trim()) {
        url.searchParams.set('user', activeUsername.trim());
      } else {
        url.searchParams.delete('user');
      }
      window.history.replaceState({}, '', url.toString());
    } catch {
      // ignore history errors
    }
  }, [section, activeUsername]);

  const savedIds = useMemo(() => new Set(savedMedia.map((m) => m.id)), [savedMedia]);

  const handleToggleSave = useCallback((media: AniListMedia) => {
    setSavedMedia((prev) => {
      const exists = prev.some((m) => m.id === media.id);
      if (exists) return prev.filter((m) => m.id !== media.id);
      return [media, ...prev];
    });
  }, []);

  const handleSectionChange = (nextSection: AppSection) => {
    setSection(nextSection);
    setPage(1);
    if (nextSection === 'seasonal') {
      const current = getCurrentAnimeSeason();
      setFilters((prev) => ({
        ...INITIAL_FILTERS,
        type: 'ANIME',
        season: current.season,
        year: String(current.year),
        sortField: 'POPULARITY',
        sortDirection: 'DESC',
        search: prev.search,
      }));
    } else if (nextSection === 'catalog') {
      setFilters((prev) => ({
        ...prev,
        season: '',
        year: '',
      }));
    } else if (nextSection === 'userlist' || nextSection === 'recommendations') {
      setFilters((prev) => ({
        ...prev,
        season: '',
        year: '',
      }));
    }
  };

  const handleQuickUsernameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = quickUsername.trim();
    if (!cleaned) return;
    setActiveUsername(cleaned);
    setQuickUsername('');
    handleSectionChange('userlist');
  };

  const handleResetFilters = () => {
    if (section === 'seasonal') {
      const current = getCurrentAnimeSeason();
      setFilters({
        ...INITIAL_FILTERS,
        type: 'ANIME',
        season: current.season,
        year: String(current.year),
      });
    } else {
      setFilters((prev) => ({
        ...INITIAL_FILTERS,
        type: prev.type,
      }));
    }
    setPage(1);
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.search.trim()) count += 1;
    count += filters.genresInclude.length + filters.genresExclude.length;
    count += filters.tagsInclude.length + filters.tagsExclude.length;
    count +=
      filters.formats.length +
      filters.formatsExclude.length +
      filters.statuses.length +
      filters.statusesExclude.length +
      filters.sources.length;
    count += filters.countriesInclude.length + filters.countriesExclude.length;
    count += filters.userListStatuses.length + filters.userListStatusesExclude.length;
    if (filters.season) count += 1;
    if (filters.year || filters.yearFrom || filters.yearTo) count += 1;
    if (filters.studio) count += 1;
    if (filters.minScore > 0 || filters.maxScore < 100) count += 1;
    if (filters.minLength || filters.maxLength) count += 1;
    return count;
  }, [filters]);

  // Compute displayed items depending on section
  const filteredUserEntries = useMemo(
    () => (section === 'userlist' ? filterAndSortUserEntries(userEntries, filters) : []),
    [section, userEntries, filters]
  );

  const filteredSavedMedia = useMemo(() => {
    if (section !== 'saved') return [];
    const matching = savedMedia.filter((m) => matchesMediaFilters(m, filters));
    return sortMediaLocally(matching, filters);
  }, [section, savedMedia, filters]);

  const filteredRecommendations = useMemo(
    () =>
      section === 'recommendations'
        ? filterAndSortRecommendations(recommendations, filters)
        : [],
    [section, recommendations, filters]
  );

  const displayedItems = useMemo<DisplayMediaItem[]>(() => {
    if (section === 'userlist') {
      const start = (page - 1) * perPage;
      return filteredUserEntries.slice(start, start + perPage).map((entry) => ({
        media: entry.media,
        userEntry: entry,
      }));
    }
    if (section === 'recommendations') {
      const start = (page - 1) * perPage;
      return filteredRecommendations.slice(start, start + perPage).map((rec) => ({
        media: rec.media,
        recommendation: rec,
      }));
    }
    if (section === 'saved') {
      const start = (page - 1) * perPage;
      return filteredSavedMedia.slice(start, start + perPage).map((media) => ({
        media,
      }));
    }
    return catalogMedia.map((media) => ({ media }));
  }, [
    section,
    catalogMedia,
    filteredUserEntries,
    filteredRecommendations,
    filteredSavedMedia,
    page,
    perPage,
  ]);

  const activeTotalCount = useMemo(() => {
    if (section === 'userlist') return filteredUserEntries.length;
    if (section === 'recommendations') return filteredRecommendations.length;
    if (section === 'saved') return filteredSavedMedia.length;
    return pageInfo.total || catalogMedia.length;
  }, [
    section,
    filteredUserEntries.length,
    filteredRecommendations.length,
    filteredSavedMedia.length,
    pageInfo.total,
    catalogMedia.length,
  ]);

  const effectivePagination = useMemo(() => {
    if (section === 'userlist' || section === 'recommendations' || section === 'saved') {
      const total =
        section === 'userlist'
          ? filteredUserEntries.length
          : section === 'recommendations'
          ? filteredRecommendations.length
          : filteredSavedMedia.length;
      const lastPage = Math.max(1, Math.ceil(total / perPage));
      return {
        currentPage: page,
        lastPage,
        hasNextPage: page < lastPage,
      };
    }
    return {
      currentPage: page,
      lastPage: pageInfo.lastPage,
      hasNextPage: pageInfo.hasNextPage,
    };
  }, [
    section,
    filteredUserEntries.length,
    filteredRecommendations.length,
    filteredSavedMedia.length,
    page,
    perPage,
    pageInfo,
  ]);

  const handleTableSortChange = (
    field: CatalogSortField | UserListSortField | RecommendationSortField
  ) => {
    updateFilters((prev) => {
      if (section === 'userlist') {
        const nextField = field as UserListSortField;
        const nextDir =
          prev.userSortField === nextField
            ? prev.sortDirection === 'DESC'
              ? 'ASC'
              : 'DESC'
            : nextField === 'TITLE'
            ? 'ASC'
            : 'DESC';
        return {
          ...prev,
          userSortField: nextField,
          sortDirection: nextDir,
        };
      }
      if (section === 'recommendations') {
        const nextField = field as RecommendationSortField;
        const nextDir =
          prev.recommendationSortField === nextField
            ? prev.sortDirection === 'DESC'
              ? 'ASC'
              : 'DESC'
            : nextField === 'TITLE'
            ? 'ASC'
            : 'DESC';
        return {
          ...prev,
          recommendationSortField: nextField,
          sortDirection: nextDir,
        };
      }
      const nextField = field as CatalogSortField;
      const nextDir =
        prev.sortField === nextField
          ? prev.sortDirection === 'DESC'
            ? 'ASC'
            : 'DESC'
          : nextField === 'TITLE_ENGLISH' || nextField === 'TITLE_ROMAJI'
          ? 'ASC'
          : 'DESC';
      return {
        ...prev,
        sortField: nextField,
        sortDirection: nextDir,
      };
    });
  };

  const handleSelectRelatedMedia = async (id: number) => {
    try {
      const full = await fetchMediaDetail(id);
      setSelectedMedia(full);
    } catch {
      // ignore if fails
    }
  };

  const sectionHeading = useMemo(() => {
    if (section === 'seasonal') {
      const current = getCurrentAnimeSeason();
      return `${formatSeason(
        (filters.season || current.season) as typeof current.season,
        Number(filters.year) || current.year
      )} Season`;
    }
    if (section === 'userlist') {
      return `User ${filters.type === 'ANIME' ? 'Anime' : 'Manga'} List`;
    }
    if (section === 'recommendations') {
      return `${filters.type === 'ANIME' ? 'Anime' : 'Manga'} Recommendations`;
    }
    if (section === 'saved') {
      return `Saved (${savedMedia.length})`;
    }
    return `AniList ${filters.type === 'ANIME' ? 'Anime' : 'Manga'} Catalog`;
  }, [section, filters.type, filters.season, filters.year, savedMedia.length]);

  const isLoading =
    section === 'catalog' || section === 'seasonal'
      ? catalogLoading
      : section === 'userlist'
      ? userLoading
      : section === 'recommendations'
      ? userLoading || recLoading
      : false;

  const activeError =
    section === 'catalog' || section === 'seasonal'
      ? catalogError
      : section === 'userlist'
      ? userError
      : section === 'recommendations'
      ? userError || recError
      : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex max-w-[1680px] items-center justify-between gap-8 px-4 py-3 sm:px-6">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => handleSectionChange('catalog')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-slate-100"
          >
            AniKatalog
          </button>

          {/* Zone 2: Concise single-line nav links */}
          <nav
            aria-label="Main navigation"
            className="flex items-center gap-5 overflow-x-auto text-sm font-medium sm:gap-7"
          >
            {(
              [
                { id: 'catalog', label: 'Catalog' },
                { id: 'seasonal', label: 'This Season' },
                { id: 'userlist', label: 'User List' },
                { id: 'recommendations', label: 'Recommendations' },
                { id: 'saved', label: 'Saved' },
              ] as { id: AppSection; label: string }[]
            ).map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSectionChange(item.id)}
                  className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-blue-600 font-semibold text-blue-600 dark:border-blue-400 dark:text-blue-400'
                      : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                  <span className="hidden sm:inline">Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
                  <span className="hidden sm:inline">Dark Mode</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="mx-auto flex max-w-[1680px] gap-6 px-4 py-4 sm:px-6">
        {/* Desktop Filter Sidebar */}
        <div className="hidden w-[260px] shrink-0 lg:block">
          <div className="sticky top-16 max-h-[calc(100vh-4.5rem)] overflow-y-auto pr-2 custom-scrollbar">
            <FilterSidebar
              filters={filters}
              section={section}
              genres={genres}
              tags={tags}
              studios={studios}
              onChange={updateFilters}
              onReset={handleResetFilters}
            />
          </div>
        </div>

        {/* Mobile Filter Drawer */}
        {mobileFiltersOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filter panel"
            className="fixed inset-0 z-50 flex bg-slate-950/60 lg:hidden"
            onClick={() => setMobileFiltersOpen(false)}
          >
            <div
              className="h-full w-full max-w-xs overflow-y-auto bg-slate-50 p-5 shadow-xl custom-scrollbar dark:bg-slate-950"
              onClick={(e) => e.stopPropagation()}
            >
              <FilterSidebar
                filters={filters}
                section={section}
                genres={genres}
                tags={tags}
                studios={studios}
                onChange={updateFilters}
                onReset={handleResetFilters}
                onCloseMobile={() => setMobileFiltersOpen(false)}
              />
            </div>
          </div>
        )}

        {/* Right Main Content Viewport */}
        <main className="min-w-0 flex-1">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {sectionHeading}
              </h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {section === 'userlist'
                  ? 'Search any public AniList username, then filter and sort their entire list.'
                  : section === 'recommendations'
                  ? 'Personalized recommendations based on favorites and top genres from a user’s AniList.'
                  : section === 'saved'
                  ? 'Titles you have saved locally in your browser.'
                  : 'Filter by genre, tag exclusions, season, year, format, score, studio, and length.'}
              </p>
            </div>

            {section !== 'userlist' && section !== 'recommendations' && (
              <form
                onSubmit={handleQuickUsernameSubmit}
                className="flex w-full items-center gap-2 sm:w-auto"
              >
                <div className="relative flex-1 sm:w-56">
                  <UserSearch
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={quickUsername}
                    onChange={(e) => setQuickUsername(e.target.value)}
                    placeholder="Check AniList user list..."
                    aria-label="Check AniList user list"
                    className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!quickUsername.trim()}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-600 hover:text-blue-600 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-400 dark:hover:text-blue-400 whitespace-nowrap shrink-0"
                >
                  View List
                </button>
              </form>
            )}
          </div>

          {section === 'userlist' && (
            <UserListLookup
              activeUsername={activeUsername}
              userProfile={userProfile}
              entries={userEntries}
              selectedStatuses={filters.userListStatuses}
              mediaType={filters.type}
              loading={userLoading}
              onLookup={(uname) => {
                setPage(1);
                setActiveUsername(uname);
              }}
              onChangeMediaType={(nextType) => {
                if (nextType === filters.type) return;
                updateFilters((prev) => ({
                  ...prev,
                  type: nextType,
                  formats: [],
                  formatsExclude: [],
                  season: nextType === 'MANGA' ? '' : prev.season,
                  year: nextType === 'MANGA' ? '' : prev.year,
                  studio: nextType === 'MANGA' ? null : prev.studio,
                }));
              }}
              onSelectStatusTab={(status) => {
                updateFilters((prev) => ({
                  ...prev,
                  userListStatuses: status === 'ALL' ? [] : [status],
                  userListStatusesExclude: [],
                }));
              }}
              onViewRecommendations={() => handleSectionChange('recommendations')}
            />
          )}

          {section === 'recommendations' && (
            <RecommendationsHeader
              activeUsername={activeUsername}
              userProfile={userProfile}
              mediaType={filters.type}
              topGenres={recTopGenres}
              seedNames={recSeedNames}
              loading={userLoading || recLoading}
              onLookup={(uname) => {
                setPage(1);
                setActiveUsername(uname);
              }}
              onChangeMediaType={(nextType) => {
                if (nextType === filters.type) return;
                updateFilters((prev) => ({
                  ...prev,
                  type: nextType,
                  formats: [],
                  formatsExclude: [],
                  season: nextType === 'MANGA' ? '' : prev.season,
                  year: nextType === 'MANGA' ? '' : prev.year,
                  studio: nextType === 'MANGA' ? null : prev.studio,
                }));
              }}
              onViewUserList={() => handleSectionChange('userlist')}
            />
          )}

          <SortToolbar
            filters={filters}
            section={section}
            viewMode={viewMode}
            perPage={perPage}
            totalCount={isLoading ? null : activeTotalCount}
            activeFilterCount={activeFilterCount}
            onChangeFilters={updateFilters}
            onChangeViewMode={setViewMode}
            onChangePerPage={(val) => {
              setPerPage(val);
              setPage(1);
            }}
            onOpenMobileFilters={() => setMobileFiltersOpen(true)}
          />

          <ActiveFiltersBar
            filters={filters}
            onChange={updateFilters}
            onReset={handleResetFilters}
          />

          {/* Content States */}
          <div className="mt-4">
            {isLoading ? (
              <CatalogSkeleton viewMode={viewMode} count={perPage > 25 ? 24 : 18} />
            ) : activeError ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-slate-900">
                <AlertCircle className="mb-3 h-8 w-8 text-rose-500" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                  Failed to Load Data
                </h2>
                <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
                  {activeError}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    if (section === 'userlist') {
                      loadUserList(activeUsername, filters.type);
                    } else if (section === 'recommendations') {
                      if (userError) {
                        loadUserList(activeUsername, filters.type);
                      } else {
                        setRecTick((t) => t + 1);
                      }
                    } else {
                      setReloadTick((t) => t + 1);
                    }
                  }}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Retry</span>
                </button>
              </div>
            ) : displayedItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-slate-900">
                {section === 'saved' && savedMedia.length === 0 ? (
                  <>
                    <Bookmark className="mb-3 h-8 w-8 text-slate-400" aria-hidden="true" />
                    <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                      No Saved Titles Yet
                    </h2>
                    <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
                      Click the bookmark icon on any anime or manga in the catalog to save it here.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleSectionChange('catalog')}
                      className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      Browse Catalog
                    </button>
                  </>
                ) : (
                  <>
                    <X className="mb-3 h-8 w-8 text-slate-400" aria-hidden="true" />
                    <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                      No Matching Titles Found
                    </h2>
                    <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
                      Try adjusting or clearing your genre, tag, or year filters to see more results.
                    </p>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reset All Filters</span>
                    </button>
                  </>
                )}
              </div>
            ) : (
              <>
                {viewMode === 'grid' && (
                  <MediaGrid
                    items={displayedItems}
                    savedIds={savedIds}
                    onSelect={setSelectedMedia}
                    onToggleSave={handleToggleSave}
                  />
                )}
                {viewMode === 'list' && (
                  <MediaList
                    items={displayedItems}
                    savedIds={savedIds}
                    onSelect={setSelectedMedia}
                    onToggleSave={handleToggleSave}
                  />
                )}
                {viewMode === 'table' && (
                  <MediaTable
                    items={displayedItems}
                    mediaType={filters.type}
                    section={section}
                    filters={filters}
                    savedIds={savedIds}
                    pageOffset={(page - 1) * perPage}
                    onSelect={setSelectedMedia}
                    onToggleSave={handleToggleSave}
                    onSortChange={handleTableSortChange}
                  />
                )}

                <PaginationBar
                  currentPage={effectivePagination.currentPage}
                  lastPage={effectivePagination.lastPage}
                  hasNextPage={effectivePagination.hasNextPage}
                  onPageChange={(nextPage) => {
                    setPage(nextPage);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              </>
            )}
          </div>
        </main>
      </div>

      {selectedMedia && (
        <MediaDetailModal
          initialMedia={selectedMedia}
          userEntry={
            section === 'userlist'
              ? userEntries.find((e) => e.media.id === selectedMedia.id)
              : undefined
          }
          isSaved={savedIds.has(selectedMedia.id)}
          onClose={() => setSelectedMedia(null)}
          onToggleSave={handleToggleSave}
          onFilterByGenre={(genre) => {
            updateFilters((prev) => ({
              ...prev,
              genresInclude: prev.genresInclude.includes(genre)
                ? prev.genresInclude
                : [...prev.genresInclude, genre],
            }));
          }}
          onFilterByStudio={(studio) => {
            updateFilters((prev) => ({
              ...prev,
              type: 'ANIME',
              studio,
            }));
          }}
          onSelectRelated={handleSelectRelatedMedia}
        />
      )}
    </div>
  );
}
