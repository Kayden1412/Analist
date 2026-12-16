import { Bookmark, Star } from 'lucide-react';
import type { AniListMedia, RecommendationItem, UserListEntry } from '../types/anilist';
import {
  formatLength,
  formatMediaFormat,
  formatUserListStatus,
  getPrimaryTitle,
} from '../utils/formatters';
import { MediaCover } from './MediaCover';

export interface DisplayMediaItem {
  media: AniListMedia;
  userEntry?: UserListEntry;
  recommendation?: RecommendationItem;
}

interface MediaGridProps {
  items: DisplayMediaItem[];
  savedIds: Set<number>;
  onSelect: (media: AniListMedia) => void;
  onToggleSave: (media: AniListMedia) => void;
}

export function MediaGrid({ items, savedIds, onSelect, onToggleSave }: MediaGridProps) {
  return (
    <div className="grid grid-cols-2 gap-x-3.5 gap-y-5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
      {items.map(({ media, userEntry, recommendation }) => {
        const title = getPrimaryTitle(media);
        const year = media.seasonYear || media.startDate?.year;
        const isSaved = savedIds.has(media.id);
        const topGenres = (media.genres || []).slice(0, 3).join(' · ');

        return (
          <article key={media.id} className="group flex flex-col">
            <div className="relative overflow-hidden rounded-lg border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => onSelect(media)}
                className="block w-full text-left focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                <div className="aspect-[5/7] w-full overflow-hidden">
                  <MediaCover
                    src={media.coverImage.large || media.coverImage.extraLarge}
                    alt={title}
                    accentColor={media.coverImage.color}
                    className="h-full w-full transition-transform duration-200 ease-out group-hover:scale-[1.03]"
                  />
                </div>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSave(media);
                }}
                aria-label={isSaved ? `Remove ${title} from saved` : `Save ${title}`}
                title={isSaved ? 'Saved' : 'Save to list'}
                className={`absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
                  isSaved
                    ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                    : 'border-white/20 bg-slate-950/65 text-white opacity-90 hover:bg-slate-950/85'
                }`}
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </div>

            <div className="mt-2.5 flex flex-col gap-1">
              <button
                type="button"
                onClick={() => onSelect(media)}
                className="line-clamp-2 text-left font-display text-sm font-semibold leading-snug text-slate-900 transition-colors hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-slate-100 dark:hover:text-blue-400"
              >
                {title}
              </button>

              <div className="flex flex-wrap items-center gap-x-1.5 text-xs text-slate-500 dark:text-slate-400">
                <span>{formatMediaFormat(media.format)}</span>
                {year ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{year}</span>
                  </>
                ) : null}
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{formatLength(media)}</span>
                {media.averageScore ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-0.5 font-mono-tabular font-medium text-slate-700 dark:text-slate-200">
                      <Star className="h-3 w-3 text-amber-500 fill-amber-500" aria-hidden="true" />
                      {media.averageScore}%
                    </span>
                  </>
                ) : null}
              </div>

              {userEntry ? (
                <div className="flex flex-wrap items-center gap-x-1.5 text-xs font-medium text-blue-600 dark:text-blue-400">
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
                      <span className="font-mono-tabular">Score {userEntry.score}</span>
                    </>
                  )}
                </div>
              ) : recommendation ? (
                <p className="line-clamp-2 text-xs font-medium text-blue-600 dark:text-blue-400">
                  {recommendation.reasonText}
                  {recommendation.communityRating > 0 ? (
                    <span className="font-mono-tabular text-slate-500 dark:text-slate-400">
                      {' '}· +{recommendation.communityRating}
                    </span>
                  ) : null}
                </p>
              ) : topGenres ? (
                <p className="truncate text-xs text-slate-400 dark:text-slate-500">{topGenres}</p>
              ) : null}
            </div>
          </article>
        );
      })}
    </div>
  );
}
