import { Bookmark, Star } from 'lucide-react';
import type { AniListMedia } from '../types/anilist';
import {
  formatCompactNumber,
  formatLength,
  formatMediaFormat,
  formatMediaStatus,
  formatSeason,
  formatUserListStatus,
  getPrimaryTitle,
  getSecondaryTitle,
} from '../utils/formatters';
import { MediaCover } from './MediaCover';
import type { DisplayMediaItem } from './MediaGrid';

interface MediaListProps {
  items: DisplayMediaItem[];
  savedIds: Set<number>;
  onSelect: (media: AniListMedia) => void;
  onToggleSave: (media: AniListMedia) => void;
}

export function MediaList({ items, savedIds, onSelect, onToggleSave }: MediaListProps) {
  return (
    <div className="divide-y divide-slate-200 border-t border-b border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
      {items.map(({ media, userEntry, recommendation }) => {
        const title = getPrimaryTitle(media);
        const secondary = getSecondaryTitle(media);
        const mainStudio = media.studios?.nodes?.[0]?.name;
        const isSaved = savedIds.has(media.id);

        return (
          <article
            key={media.id}
            className="flex items-start gap-4 px-4 py-3.5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
          >
            <button
              type="button"
              onClick={() => onSelect(media)}
              className="h-20 w-14 shrink-0 overflow-hidden rounded-md border border-slate-200 bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800"
            >
              <MediaCover
                src={media.coverImage.medium || media.coverImage.large}
                alt={title}
                accentColor={media.coverImage.color}
                className="h-full w-full"
              />
            </button>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelect(media)}
                  className="text-left font-display text-sm font-semibold text-slate-900 hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-slate-100 dark:hover:text-blue-400"
                >
                  {title}
                </button>
              </div>

              {secondary && (
                <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                  {secondary}
                </p>
              )}

              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 dark:text-slate-300">
                <span>{formatMediaFormat(media.format)}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{formatLength(media)}</span>
                <span aria-hidden="true">·</span>
                <span>{formatMediaStatus(media.status)}</span>
                {(media.season || media.seasonYear || media.startDate?.year) && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {formatSeason(media.season, media.seasonYear || media.startDate?.year || null)}
                    </span>
                  </>
                )}
                {mainStudio && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{mainStudio}</span>
                  </>
                )}
              </div>

              {media.genres.length > 0 && (
                <p className="mt-1 truncate text-xs text-slate-400 dark:text-slate-500">
                  {media.genres.join(' · ')}
                </p>
              )}

              {recommendation && (
                <p className="mt-1.5 text-xs font-medium text-blue-600 dark:text-blue-400">
                  {recommendation.reasonText}
                  {recommendation.communityRating > 0 ? (
                    <span className="font-mono-tabular text-slate-500 dark:text-slate-400">
                      {' '}· +{recommendation.communityRating} community votes
                    </span>
                  ) : null}
                </p>
              )}

              {userEntry && (
                <div className="mt-1.5 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs font-medium text-blue-600 dark:text-blue-400">
                    <span>{formatUserListStatus(userEntry.status)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      Progress {userEntry.progress}
                      {media.episodes
                        ? `/${media.episodes}`
                        : media.chapters
                        ? `/${media.chapters}`
                        : ''}
                    </span>
                    {userEntry.score > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">My Score: {userEntry.score}</span>
                      </>
                    )}
                    {userEntry.repeat > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">Repeated {userEntry.repeat}×</span>
                      </>
                    )}
                  </div>
                  {userEntry.notes && (
                    <p className="line-clamp-1 text-xs italic text-slate-500 dark:text-slate-400">
                      Notes: {userEntry.notes}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-4 self-center">
              <div className="hidden text-right sm:block">
                <div className="inline-flex items-center justify-end gap-1 font-mono-tabular text-sm font-semibold text-slate-900 dark:text-slate-100">
                  <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" aria-hidden="true" />
                  <span>{media.averageScore ? `${media.averageScore}%` : '—'}</span>
                </div>
                <div className="font-mono-tabular text-xs text-slate-400 dark:text-slate-500">
                  {formatCompactNumber(media.popularity)} users
                </div>
              </div>

              <button
                type="button"
                onClick={() => onToggleSave(media)}
                aria-label={isSaved ? `Remove ${title} from saved` : `Save ${title}`}
                className={`rounded-md border p-2 transition-colors ${
                  isSaved
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                }`}
              >
                <Bookmark
                  className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
