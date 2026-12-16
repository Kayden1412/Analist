import { ArrowDown, ArrowUp, Bookmark } from 'lucide-react';
import type {
  AniListMedia,
  AppSection,
  CatalogSortField,
  FilterState,
  MediaType,
  RecommendationSortField,
  UserListSortField,
} from '../types/anilist';
import {
  formatCompactNumber,
  formatLength,
  formatMediaFormat,
  formatMediaStatus,
  formatSeason,
  formatUserListStatus,
  getPrimaryTitle,
} from '../utils/formatters';
import { MediaCover } from './MediaCover';
import type { DisplayMediaItem } from './MediaGrid';

interface MediaTableProps {
  items: DisplayMediaItem[];
  mediaType: MediaType;
  section: AppSection;
  filters: FilterState;
  savedIds: Set<number>;
  pageOffset: number;
  onSelect: (media: AniListMedia) => void;
  onToggleSave: (media: AniListMedia) => void;
  onSortChange: (field: CatalogSortField | UserListSortField | RecommendationSortField) => void;
}

export function MediaTable({
  items,
  mediaType,
  section,
  filters,
  savedIds,
  pageOffset,
  onSelect,
  onToggleSave,
  onSortChange,
}: MediaTableProps) {
  const isUserList = section === 'userlist';
  const isRecommendations = section === 'recommendations';

  const renderSortIcon = (
    catalogField: CatalogSortField,
    userField?: UserListSortField,
    recField?: RecommendationSortField
  ) => {
    const active = isUserList
      ? userField && filters.userSortField === userField
      : isRecommendations
      ? recField && filters.recommendationSortField === recField
      : filters.sortField === catalogField;
    if (!active) return null;
    return filters.sortDirection === 'DESC' ? (
      <ArrowDown className="inline h-3 w-3 text-blue-600 dark:text-blue-400" aria-hidden="true" />
    ) : (
      <ArrowUp className="inline h-3 w-3 text-blue-600 dark:text-blue-400" aria-hidden="true" />
    );
  };

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <table className="w-full min-w-[780px] border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
            <th className="w-12 px-3 py-2.5 text-right font-semibold">#</th>
            <th className="px-3 py-2.5 font-semibold">
              <button
                type="button"
                onClick={() =>
                  onSortChange(isUserList || isRecommendations ? 'TITLE' : 'TITLE_ENGLISH')
                }
                className="inline-flex items-center gap-1 font-semibold hover:text-slate-900 dark:hover:text-slate-100"
              >
                <span>Title</span>
                {renderSortIcon('TITLE_ENGLISH', 'TITLE', 'TITLE')}
              </button>
            </th>
            <th className="px-3 py-2.5 font-semibold">Format</th>
            <th className="px-3 py-2.5 font-semibold">Status</th>
            <th className="px-3 py-2.5 font-semibold">
              <button
                type="button"
                onClick={() => onSortChange('START_DATE')}
                className="inline-flex items-center gap-1 font-semibold hover:text-slate-900 dark:hover:text-slate-100"
              >
                <span>Release</span>
                {renderSortIcon('START_DATE', 'START_DATE', 'START_DATE')}
              </button>
            </th>
            <th className="px-3 py-2.5 text-right font-semibold">
              <button
                type="button"
                onClick={() =>
                  onSortChange(
                    isUserList || isRecommendations
                      ? 'EPISODES'
                      : mediaType === 'ANIME'
                      ? 'EPISODES'
                      : 'CHAPTERS'
                  )
                }
                className="inline-flex items-center gap-1 font-semibold hover:text-slate-900 dark:hover:text-slate-100"
              >
                <span>{mediaType === 'ANIME' ? 'Eps' : 'Ch'}</span>
                {renderSortIcon(
                  mediaType === 'ANIME' ? 'EPISODES' : 'CHAPTERS',
                  'EPISODES',
                  'EPISODES'
                )}
              </button>
            </th>
            {isUserList && (
              <>
                <th className="px-3 py-2.5 text-right font-semibold">
                  <button
                    type="button"
                    onClick={() => onSortChange('USER_PROGRESS')}
                    className="inline-flex items-center gap-1 font-semibold hover:text-slate-900 dark:hover:text-slate-100"
                  >
                    <span>Progress</span>
                    {renderSortIcon('POPULARITY', 'USER_PROGRESS')}
                  </button>
                </th>
                <th className="px-3 py-2.5 text-right font-semibold">
                  <button
                    type="button"
                    onClick={() => onSortChange('USER_SCORE')}
                    className="inline-flex items-center gap-1 font-semibold hover:text-slate-900 dark:hover:text-slate-100"
                  >
                    <span>My Score</span>
                    {renderSortIcon('SCORE', 'USER_SCORE')}
                  </button>
                </th>
              </>
            )}
            <th className="px-3 py-2.5 text-right font-semibold">
              <button
                type="button"
                onClick={() => onSortChange('SCORE')}
                className="inline-flex items-center gap-1 font-semibold hover:text-slate-900 dark:hover:text-slate-100"
              >
                <span>Score</span>
                {renderSortIcon('SCORE', 'SCORE', 'SCORE')}
              </button>
            </th>
            <th className="px-3 py-2.5 text-right font-semibold">
              <button
                type="button"
                onClick={() => onSortChange('POPULARITY')}
                className="inline-flex items-center gap-1 font-semibold hover:text-slate-900 dark:hover:text-slate-100"
              >
                <span>Popularity</span>
                {renderSortIcon('POPULARITY', 'POPULARITY', 'POPULARITY')}
              </button>
            </th>
            {!isUserList && (
              <th className="px-3 py-2.5 text-right font-semibold">
                <button
                  type="button"
                  onClick={() => onSortChange('FAVOURITES')}
                  className="inline-flex items-center gap-1 font-semibold hover:text-slate-900 dark:hover:text-slate-100"
                >
                  <span>Favorites</span>
                  {renderSortIcon('FAVOURITES')}
                </button>
              </th>
            )}
            <th className="w-12 px-3 py-2.5 text-center font-semibold">Save</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
          {items.map(({ media, userEntry, recommendation }, index) => {
            const title = getPrimaryTitle(media);
            const isSaved = savedIds.has(media.id);
            return (
              <tr
                key={media.id}
                className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
              >
                <td className="px-3 py-2 text-right font-mono-tabular text-slate-400">
                  {pageOffset + index + 1}
                </td>
                <td className="px-3 py-2">
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onSelect(media)}
                      className="h-9 w-7 shrink-0 overflow-hidden rounded border border-slate-200 dark:border-slate-700"
                    >
                      <MediaCover
                        src={media.coverImage.medium}
                        alt={title}
                        accentColor={media.coverImage.color}
                        className="h-full w-full"
                      />
                    </button>
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onSelect(media)}
                        className="block max-w-[260px] truncate text-left font-medium text-slate-900 hover:text-blue-600 dark:text-slate-100 dark:hover:text-blue-400"
                      >
                        {title}
                      </button>
                      <span className="block max-w-[260px] truncate text-[11px] text-slate-400">
                        {recommendation
                          ? recommendation.reasonText
                          : media.genres.slice(0, 3).join(' · ')}
                      </span>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-slate-600 dark:text-slate-300">
                  {formatMediaFormat(media.format)}
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-slate-600 dark:text-slate-300">
                  {userEntry ? formatUserListStatus(userEntry.status) : formatMediaStatus(media.status)}
                </td>
                <td className="px-3 py-2 whitespace-nowrap tabular-nums text-slate-600 dark:text-slate-300">
                  {formatSeason(media.season, media.seasonYear || media.startDate?.year || null)}
                </td>
                <td className="px-3 py-2 text-right font-mono-tabular whitespace-nowrap text-slate-700 dark:text-slate-300">
                  {formatLength(media)}
                </td>
                {isUserList && (
                  <>
                    <td className="px-3 py-2 text-right font-mono-tabular whitespace-nowrap text-slate-700 dark:text-slate-300">
                      {userEntry?.progress ?? 0}
                    </td>
                    <td className="px-3 py-2 text-right font-mono-tabular font-semibold whitespace-nowrap text-blue-600 dark:text-blue-400">
                      {userEntry && userEntry.score > 0 ? userEntry.score : '—'}
                    </td>
                  </>
                )}
                <td className="px-3 py-2 text-right font-mono-tabular font-semibold whitespace-nowrap text-slate-900 dark:text-slate-100">
                  {media.averageScore ? `${media.averageScore}%` : '—'}
                </td>
                <td className="px-3 py-2 text-right font-mono-tabular whitespace-nowrap text-slate-600 dark:text-slate-300">
                  {formatCompactNumber(media.popularity)}
                </td>
                {!isUserList && (
                  <td className="px-3 py-2 text-right font-mono-tabular whitespace-nowrap text-slate-600 dark:text-slate-300">
                    {formatCompactNumber(media.favourites)}
                  </td>
                )}
                <td className="px-3 py-2 text-center">
                  <button
                    type="button"
                    onClick={() => onToggleSave(media)}
                    aria-label={isSaved ? `Remove ${title} from saved` : `Save ${title}`}
                    className={`inline-flex rounded p-1.5 transition-colors ${
                      isSaved
                        ? 'text-blue-600 dark:text-blue-400'
                        : 'text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    <Bookmark
                      className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
