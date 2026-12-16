import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Search, User } from 'lucide-react';
import { USER_LIST_STATUSES } from '../constants/filters';
import type {
  AniListUserProfile,
  MediaType,
  UserListEntry,
  UserListStatus,
} from '../types/anilist';
import { formatCompactNumber } from '../utils/formatters';

interface UserListLookupProps {
  activeUsername: string;
  userProfile: AniListUserProfile | null;
  entries: UserListEntry[];
  selectedStatuses: UserListStatus[];
  mediaType: MediaType;
  loading: boolean;
  onLookup: (username: string) => void;
  onChangeMediaType: (type: MediaType) => void;
  onSelectStatusTab: (status: UserListStatus | 'ALL') => void;
  onViewRecommendations?: () => void;
}

export function UserListLookup({
  activeUsername,
  userProfile,
  entries,
  selectedStatuses,
  mediaType,
  loading,
  onLookup,
  onChangeMediaType,
  onSelectStatusTab,
  onViewRecommendations,
}: UserListLookupProps) {
  const [input, setInput] = useState(activeUsername);

  useEffect(() => {
    setInput(activeUsername);
  }, [activeUsername]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onLookup(input.trim());
    }
  };

  const stats =
    mediaType === 'ANIME' ? userProfile?.statistics?.anime : userProfile?.statistics?.manga;

  const statusCounts = useMemo(() => {
    const counts: Record<UserListStatus, number> = {
      CURRENT: 0,
      PLANNING: 0,
      COMPLETED: 0,
      PAUSED: 0,
      DROPPED: 0,
      REPEATING: 0,
    };
    for (const entry of entries) {
      if (entry.status in counts) {
        counts[entry.status] += 1;
      }
    }
    return counts;
  }, [entries]);

  const getStatusTabLabel = (status: UserListStatus) => {
    if (status === 'CURRENT') {
      return mediaType === 'ANIME' ? 'Watching' : 'Reading';
    }
    const found = USER_LIST_STATUSES.find((s) => s.value === status);
    return found ? found.label : status;
  };

  return (
    <div className="mb-5 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <form onSubmit={handleSubmit} className="flex flex-1 flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1 max-w-md">
            <User
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter AniList username (e.g. Josh)..."
              aria-label="AniList username"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:bg-slate-900"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{loading ? 'Loading...' : 'View List'}</span>
          </button>

          {/* Direct Anime / Manga List Switch */}
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            {(['ANIME', 'MANGA'] as MediaType[]).map((t) => {
              const active = mediaType === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => onChangeMediaType(t)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-900 dark:text-blue-400'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {t === 'ANIME' ? 'Anime' : 'Manga'}
                </button>
              );
            })}
          </div>
        </form>
      </div>

      {userProfile && (
        <div className="mt-4 space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {userProfile.avatar?.medium ? (
                <img
                  src={userProfile.avatar.medium}
                  alt={userProfile.name}
                  referrerPolicy="no-referrer"
                  className="h-10 w-10 rounded-full border border-slate-200 object-cover dark:border-slate-700"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <User className="h-5 w-5" aria-hidden="true" />
                </div>
              )}
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                    {userProfile.name}
                  </span>
                  <a
                    href={userProfile.siteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline dark:text-blue-400"
                  >
                    <span>AniList Profile</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
                {stats && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono-tabular font-semibold text-slate-700 dark:text-slate-200">
                      {formatCompactNumber(stats.count)}
                    </span>{' '}
                    {mediaType === 'ANIME' ? 'anime' : 'manga'}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span className="font-mono-tabular font-semibold text-slate-700 dark:text-slate-200">
                      {formatCompactNumber(
                        mediaType === 'ANIME'
                          ? userProfile.statistics?.anime?.episodesWatched
                          : userProfile.statistics?.manga?.chaptersRead
                      )}
                    </span>{' '}
                    {mediaType === 'ANIME' ? 'episodes watched' : 'chapters read'}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    Mean score{' '}
                    <span className="font-mono-tabular font-semibold text-slate-700 dark:text-slate-200">
                      {stats.meanScore ? stats.meanScore.toFixed(1) : '—'}
                    </span>
                  </p>
                )}
              </div>
            </div>

            {onViewRecommendations && entries.length > 0 && (
              <button
                type="button"
                onClick={onViewRecommendations}
                className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100 dark:border-blue-900/60 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-900/70 whitespace-nowrap shrink-0"
              >
                Recommend from This List
              </button>
            )}
          </div>

          {/* Interactive List Status Tabs with Counts */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSelectStatusTab('ALL')}
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                selectedStatuses.length === 0
                  ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <span>All</span>
              <span className="font-mono-tabular opacity-85">{entries.length}</span>
            </button>

            {USER_LIST_STATUSES.map((st) => {
              const count = statusCounts[st.value];
              if (count === 0 && !selectedStatuses.includes(st.value)) return null;
              const active =
                selectedStatuses.length === 1 && selectedStatuses[0] === st.value;
              const multiActive =
                selectedStatuses.length > 1 && selectedStatuses.includes(st.value);
              return (
                <button
                  key={st.value}
                  type="button"
                  onClick={() => onSelectStatusTab(st.value)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    active || multiActive
                      ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  <span>{getStatusTabLabel(st.value)}</span>
                  <span className="font-mono-tabular opacity-85">{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
