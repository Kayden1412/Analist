import { useEffect, useState } from 'react';
import { Bookmark, Clock, ExternalLink, Play, Star, X } from 'lucide-react';
import { fetchMediaDetail } from '../services/anilistApi';
import type { AniListMedia, StudioFilterOption, UserListEntry } from '../types/anilist';
import {
  formatCompactNumber,
  formatCountdown,
  formatFuzzyDate,
  formatLength,
  formatMediaFormat,
  formatMediaStatus,
  formatSeason,
  formatSource,
  formatUserListStatus,
  getPrimaryTitle,
  getSecondaryTitle,
  sanitizeSynopsisToParagraphs,
} from '../utils/formatters';
import { MediaCover } from './MediaCover';

interface MediaDetailModalProps {
  initialMedia: AniListMedia;
  userEntry?: UserListEntry;
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (media: AniListMedia) => void;
  onFilterByGenre: (genre: string) => void;
  onFilterByStudio?: (studio: StudioFilterOption) => void;
  onSelectRelated: (id: number) => void;
}

const RELATION_LABELS: Record<string, string> = {
  ADAPTATION: 'Adaptation',
  PREQUEL: 'Prequel',
  SEQUEL: 'Sequel',
  PARENT: 'Parent',
  SIDE_STORY: 'Side Story',
  CHARACTER: 'Character',
  SUMMARY: 'Summary',
  ALTERNATIVE: 'Alternative',
  SPIN_OFF: 'Spin-off',
  OTHER: 'Other',
  SOURCE: 'Source',
  COMPILATION: 'Compilation',
  CONTAINS: 'Contains',
};

export function MediaDetailModal({
  initialMedia,
  userEntry,
  isSaved,
  onClose,
  onToggleSave,
  onFilterByGenre,
  onFilterByStudio,
  onSelectRelated,
}: MediaDetailModalProps) {
  const [detail, setDetail] = useState<AniListMedia>(initialMedia);
  const [loadingDetail, setLoadingDetail] = useState(true);

  useEffect(() => {
    setDetail(initialMedia);
    const controller = new AbortController();
    setLoadingDetail(true);
    fetchMediaDetail(initialMedia.id, controller.signal)
      .then((full) => {
        setDetail(full);
        setLoadingDetail(false);
      })
      .catch(() => {
        setLoadingDetail(false);
      });
    return () => controller.abort();
  }, [initialMedia]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const title = getPrimaryTitle(detail);
  const secondary = getSecondaryTitle(detail);
  const paragraphs = sanitizeSynopsisToParagraphs(detail.description);
  const studioNodes = detail.studios?.nodes || [];
  const nonSpoilerTags = (detail.tags || []).filter((t) => !t.isMediaSpoiler && !t.isAdult).slice(0, 14);
  const relations = (detail.relations?.edges || []).slice(0, 8);
  const trailerUrl =
    detail.trailer?.site === 'youtube'
      ? `https://www.youtube.com/watch?v=${detail.trailer.id}`
      : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title} details`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-xs sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl custom-scrollbar dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Optional Compact Banner (only when bannerImage exists to avoid dead dark void) */}
        {detail.bannerImage ? (
          <div className="relative h-28 w-full overflow-hidden bg-slate-900 sm:h-36">
            <img
              src={detail.bannerImage}
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close details"
              className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-lg bg-slate-950/75 text-white transition-colors hover:bg-slate-950"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="absolute top-3.5 right-3.5 z-10 flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}

        <div className="space-y-5 p-5 sm:p-6">
          {/* Top Split: Full Uncropped Cover + Header, Actions, & Structured Metadata */}
          <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-[176px_1fr] md:grid-cols-[196px_1fr]">
            <div className="mx-auto w-44 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 shadow-sm sm:mx-0 sm:w-full dark:border-slate-700 dark:bg-slate-800">
              <MediaCover
                src={detail.coverImage.extraLarge || detail.coverImage.large}
                alt={title}
                accentColor={detail.coverImage.color}
                fit="natural"
              />
            </div>

            <div className="min-w-0 space-y-3.5">
              <div className={!detail.bannerImage ? 'sm:pr-10' : ''}>
                <h2 className="font-display text-xl font-bold leading-snug text-slate-900 sm:text-2xl dark:text-slate-100">
                  {title}
                </h2>
                {secondary && (
                  <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{secondary}</p>
                )}

                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                  <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
                    <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" aria-hidden="true" />
                    Score {detail.averageScore ? `${detail.averageScore}%` : '—'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">
                    Popularity {formatCompactNumber(detail.popularity)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">
                    Favorites {formatCompactNumber(detail.favourites)}
                  </span>
                </div>
              </div>

              {/* Action Controls Row */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleSave(detail)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isSaved
                      ? 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700'
                      : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  <Bookmark
                    className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{isSaved ? 'Saved to List' : 'Save to List'}</span>
                </button>

                <a
                  href={detail.siteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  <span>View on AniList</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>

                {trailerUrl && (
                  <a
                    href={trailerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Watch Trailer</span>
                  </a>
                )}
              </div>

              {detail.nextAiringEpisode && (
                <div className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/60 dark:text-blue-300">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="tabular-nums">
                    Episode {detail.nextAiringEpisode.episode} airing in{' '}
                    {formatCountdown(detail.nextAiringEpisode.timeUntilAiring)}
                  </span>
                </div>
              )}

              {userEntry && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/60">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-medium text-blue-600 dark:text-blue-400">
                    <span>{formatUserListStatus(userEntry.status)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      Progress {userEntry.progress}
                      {detail.episodes
                        ? `/${detail.episodes}`
                        : detail.chapters
                        ? `/${detail.chapters}`
                        : ''}
                    </span>
                    {userEntry.score > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">User Score: {userEntry.score}</span>
                      </>
                    )}
                    {userEntry.repeat > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">Repeated {userEntry.repeat}×</span>
                      </>
                    )}
                  </div>
                  {(userEntry.startedAt?.year || userEntry.completedAt?.year) && (
                    <p className="mt-1 tabular-nums text-slate-500 dark:text-slate-400">
                      Started: {formatFuzzyDate(userEntry.startedAt)} · Completed:{' '}
                      {formatFuzzyDate(userEntry.completedAt)}
                    </p>
                  )}
                  {userEntry.notes && (
                    <p className="mt-1 text-slate-700 dark:text-slate-300">
                      Notes: {userEntry.notes}
                    </p>
                  )}
                </div>
              )}

              {/* Compact Multi-Column Metadata Grid */}
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-slate-200 pt-3 text-xs sm:grid-cols-3 dark:border-slate-800">
                <div>
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">Format</dt>
                  <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                    {formatMediaFormat(detail.format)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">Status</dt>
                  <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                    {formatMediaStatus(detail.status)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">
                    {detail.type === 'ANIME' ? 'Episodes' : 'Chapters / Vol'}
                  </dt>
                  <dd className="mt-0.5 font-mono-tabular font-medium text-slate-900 dark:text-slate-100">
                    {formatLength(detail)}
                    {detail.type === 'MANGA' && detail.volumes ? ` (${detail.volumes} Vol)` : ''}
                  </dd>
                </div>
                {detail.duration ? (
                  <div>
                    <dt className="text-[11px] text-slate-500 dark:text-slate-400">Duration</dt>
                    <dd className="mt-0.5 font-mono-tabular font-medium text-slate-900 dark:text-slate-100">
                      {detail.duration} min
                    </dd>
                  </div>
                ) : null}
                <div>
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">Season</dt>
                  <dd className="mt-0.5 tabular-nums font-medium text-slate-900 dark:text-slate-100">
                    {formatSeason(detail.season, detail.seasonYear)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">Release Date</dt>
                  <dd className="mt-0.5 tabular-nums font-medium text-slate-900 dark:text-slate-100">
                    {formatFuzzyDate(detail.startDate)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">Source</dt>
                  <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                    {formatSource(detail.source)}
                  </dd>
                </div>
                {studioNodes.length > 0 && (
                  <div className="col-span-2 sm:col-span-2">
                    <dt className="text-[11px] text-slate-500 dark:text-slate-400">Studio</dt>
                    <dd className="mt-0.5 flex flex-wrap gap-x-1.5 gap-y-0.5 font-medium text-slate-900 dark:text-slate-100">
                      {studioNodes.map((st, idx) => (
                        <span key={st.id} className="inline-flex items-center">
                          {onFilterByStudio ? (
                            <button
                              type="button"
                              onClick={() => {
                                onFilterByStudio({
                                  id: st.id,
                                  name: st.name,
                                  isAnimationStudio: st.isAnimationStudio,
                                });
                                onClose();
                              }}
                              className="text-blue-600 hover:underline dark:text-blue-400"
                            >
                              {st.name}
                            </button>
                          ) : (
                            <span>{st.name}</span>
                          )}
                          {idx < studioNodes.length - 1 ? <span aria-hidden="true">,</span> : null}
                        </span>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>

              {detail.genres.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {detail.genres.map((genre) => (
                    <button
                      key={genre}
                      type="button"
                      onClick={() => {
                        onFilterByGenre(genre);
                        onClose();
                      }}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-blue-600 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-blue-400 dark:hover:text-blue-400"
                    >
                      {genre}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Full-Width Body: Synopsis, Tags, Relations */}
          <div className="space-y-4 border-t border-slate-200 pt-4 dark:border-slate-800">
            <div>
              <h3 className="mb-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                Synopsis
              </h3>
              {paragraphs.length > 0 ? (
                <div className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-400">No synopsis available.</p>
              )}
            </div>

            {nonSpoilerTags.length > 0 && (
              <div>
                <h3 className="mb-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Tags
                </h3>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {nonSpoilerTags.map((t) => `${t.name}${t.rank ? ` (${t.rank}%)` : ''}`).join(' · ')}
                </p>
              </div>
            )}

            {loadingDetail && (
              <div className="h-14 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800/70" />
            )}

            {!loadingDetail && relations.length > 0 && (
              <div>
                <h3 className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Relations
                </h3>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {relations.map((edge, idx) => {
                    const relTitle = getPrimaryTitle(edge.node);
                    return (
                      <button
                        key={`${edge.node.id}-${idx}`}
                        type="button"
                        onClick={() => onSelectRelated(edge.node.id)}
                        className="flex items-center gap-3 rounded-lg border border-slate-200 p-2 text-left transition-colors hover:border-blue-500 hover:bg-slate-50 dark:border-slate-800 dark:hover:border-blue-500 dark:hover:bg-slate-800/50"
                      >
                        <div className="h-14 w-10 shrink-0 overflow-hidden rounded bg-slate-200 dark:bg-slate-800">
                          <MediaCover
                            src={edge.node.coverImage.medium}
                            alt={relTitle}
                            accentColor={edge.node.coverImage.color}
                            className="h-full w-full"
                          />
                        </div>
                        <div className="min-w-0">
                          <span className="block text-[11px] font-medium text-blue-600 dark:text-blue-400">
                            {RELATION_LABELS[edge.relationType] || edge.relationType}
                          </span>
                          <span className="block truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                            {relTitle}
                          </span>
                          <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                            {formatMediaFormat(edge.node.format)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
