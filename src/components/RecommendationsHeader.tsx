import { useEffect, useState } from 'react';
import { ExternalLink, Search, User } from 'lucide-react';
import type { AniListUserProfile, MediaType } from '../types/anilist';

interface RecommendationsHeaderProps {
  activeUsername: string;
  userProfile: AniListUserProfile | null;
  mediaType: MediaType;
  topGenres: string[];
  seedNames: string[];
  loading: boolean;
  onLookup: (username: string) => void;
  onChangeMediaType: (type: MediaType) => void;
  onViewUserList: () => void;
}

export function RecommendationsHeader({
  activeUsername,
  userProfile,
  mediaType,
  topGenres,
  seedNames,
  loading,
  onLookup,
  onChangeMediaType,
  onViewUserList,
}: RecommendationsHeaderProps) {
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
              placeholder="AniList username for recommendations..."
              aria-label="AniList username for recommendations"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:bg-slate-900"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{loading ? 'Analyzing...' : 'Get Recommendations'}</span>
          </button>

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
        <div className="mt-4 flex flex-col gap-2 border-t border-slate-200 pt-4 text-xs dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {userProfile.avatar?.medium ? (
                <img
                  src={userProfile.avatar.medium}
                  alt={userProfile.name}
                  referrerPolicy="no-referrer"
                  className="h-8 w-8 rounded-full border border-slate-200 object-cover dark:border-slate-700"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <User className="h-4 w-4" aria-hidden="true" />
                </div>
              )}
              <div>
                <span className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                  Recommendations for {userProfile.name}
                </span>
                <span className="mx-2 text-slate-400" aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onViewUserList}
                  className="font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  View full list
                </button>
              </div>
            </div>

            <a
              href={userProfile.siteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            >
              <span>AniList Profile</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>

          {(topGenres.length > 0 || seedNames.length > 0) && (
            <div className="flex flex-col gap-1 text-slate-600 dark:text-slate-400">
              {topGenres.length > 0 && (
                <p>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    Top Genres:
                  </span>{' '}
                  {topGenres.join(' · ')}
                </p>
              )}
              {seedNames.length > 0 && (
                <p className="line-clamp-2">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    Based on favorites:
                  </span>{' '}
                  {seedNames.slice(0, 5).join(' · ')}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
