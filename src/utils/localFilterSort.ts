import type {
  AniListMedia,
  FilterState,
  FuzzyDate,
  RecommendationItem,
  UserListEntry,
} from '../types/anilist';
import { getPrimaryTitle } from './formatters';

function fuzzyDateToNumber(date: FuzzyDate | null | undefined): number {
  if (!date || !date.year) return 0;
  return date.year * 10000 + (date.month ?? 1) * 100 + (date.day ?? 1);
}

export function matchesMediaFilters(media: AniListMedia, filters: FilterState): boolean {
  if (media.type !== filters.type) return false;

  const q = filters.search.trim().toLowerCase();
  if (q) {
    const candidates = [
      media.title.romaji,
      media.title.english,
      media.title.native,
      ...(media.synonyms || []),
    ]
      .filter(Boolean)
      .map((s) => (s as string).toLowerCase());
    if (!candidates.some((c) => c.includes(q))) {
      return false;
    }
  }

  if (filters.genresInclude.length > 0) {
    const mediaGenres = new Set(media.genres || []);
    if (!filters.genresInclude.every((g) => mediaGenres.has(g))) {
      return false;
    }
  }

  if (filters.genresExclude.length > 0) {
    const mediaGenres = new Set(media.genres || []);
    if (filters.genresExclude.some((g) => mediaGenres.has(g))) {
      return false;
    }
  }

  if (filters.tagsInclude.length > 0) {
    const mediaTags = new Set((media.tags || []).map((t) => t.name.toLowerCase()));
    if (!filters.tagsInclude.every((t) => mediaTags.has(t.toLowerCase()))) {
      return false;
    }
  }

  if (filters.tagsExclude.length > 0) {
    const mediaTags = new Set((media.tags || []).map((t) => t.name.toLowerCase()));
    if (filters.tagsExclude.some((t) => mediaTags.has(t.toLowerCase()))) {
      return false;
    }
  }

  if (filters.formats.length > 0) {
    if (!media.format || !filters.formats.includes(media.format)) {
      return false;
    }
  }

  if (filters.formatsExclude.length > 0) {
    if (media.format && filters.formatsExclude.includes(media.format)) {
      return false;
    }
  }

  if (filters.statuses.length > 0) {
    if (!media.status || !filters.statuses.includes(media.status)) {
      return false;
    }
  }

  if (filters.statusesExclude.length > 0) {
    if (media.status && filters.statusesExclude.includes(media.status)) {
      return false;
    }
  }

  if (filters.type === 'ANIME' && filters.season) {
    if (media.season !== filters.season) return false;
  }

  const exactYear = Number.parseInt(filters.year, 10);
  if (!Number.isNaN(exactYear) && exactYear >= 1940) {
    const mediaYear = media.seasonYear || media.startDate?.year;
    if (mediaYear !== exactYear) return false;
  } else {
    const fromYear = Number.parseInt(filters.yearFrom, 10);
    const toYear = Number.parseInt(filters.yearTo, 10);
    const mediaYear = media.seasonYear || media.startDate?.year || 0;
    if (!Number.isNaN(fromYear) && fromYear >= 1940) {
      if (!mediaYear || mediaYear < fromYear) return false;
    }
    if (!Number.isNaN(toYear) && toYear >= 1940) {
      if (!mediaYear || mediaYear > toYear) return false;
    }
  }

  if (filters.countriesInclude.length > 0) {
    if (
      !media.countryOfOrigin ||
      !filters.countriesInclude.includes(media.countryOfOrigin as (typeof filters.countriesInclude)[number])
    ) {
      return false;
    }
  }

  if (filters.countriesExclude.length > 0) {
    if (
      media.countryOfOrigin &&
      filters.countriesExclude.includes(media.countryOfOrigin as (typeof filters.countriesExclude)[number])
    ) {
      return false;
    }
  }

  if (filters.sources.length > 0) {
    if (!media.source || !filters.sources.includes(media.source)) {
      return false;
    }
  }

  if (filters.studio) {
    const targetId = filters.studio.id;
    const targetName = filters.studio.name.toLowerCase();
    const matched = (media.studios?.nodes || []).some(
      (s) => s.id === targetId || s.name.toLowerCase() === targetName
    );
    if (!matched) return false;
  }

  if (filters.minScore > 0) {
    if ((media.averageScore ?? 0) < filters.minScore) return false;
  }
  if (filters.maxScore < 100) {
    if ((media.averageScore ?? 101) > filters.maxScore) return false;
  }

  const lengthVal = filters.type === 'ANIME' ? media.episodes : media.chapters;
  const minLen = Number.parseInt(filters.minLength, 10);
  const maxLen = Number.parseInt(filters.maxLength, 10);
  if (!Number.isNaN(minLen) && minLen > 0) {
    if ((lengthVal ?? 0) < minLen) return false;
  }
  if (!Number.isNaN(maxLen) && maxLen > 0) {
    if (!lengthVal || lengthVal > maxLen) return false;
  }

  return true;
}

export function sortMediaLocally(mediaList: AniListMedia[], filters: FilterState): AniListMedia[] {
  const dir = filters.sortDirection === 'ASC' ? 1 : -1;
  return [...mediaList].sort((a, b) => {
    switch (filters.sortField) {
      case 'SCORE':
        return ((a.averageScore ?? -1) - (b.averageScore ?? -1)) * dir;
      case 'TRENDING':
        return ((a.trending ?? 0) - (b.trending ?? 0)) * dir;
      case 'FAVOURITES':
        return ((a.favourites ?? 0) - (b.favourites ?? 0)) * dir;
      case 'START_DATE':
        return (fuzzyDateToNumber(a.startDate) - fuzzyDateToNumber(b.startDate)) * dir;
      case 'END_DATE':
        return (fuzzyDateToNumber(a.endDate) - fuzzyDateToNumber(b.endDate)) * dir;
      case 'EPISODES':
        return ((a.episodes ?? 0) - (b.episodes ?? 0)) * dir;
      case 'CHAPTERS':
        return ((a.chapters ?? 0) - (b.chapters ?? 0)) * dir;
      case 'VOLUMES':
        return ((a.volumes ?? 0) - (b.volumes ?? 0)) * dir;
      case 'DURATION':
        return ((a.duration ?? 0) - (b.duration ?? 0)) * dir;
      case 'TITLE_ROMAJI':
        return (a.title.romaji || '').localeCompare(b.title.romaji || '') * dir;
      case 'TITLE_ENGLISH':
        return getPrimaryTitle(a).localeCompare(getPrimaryTitle(b)) * dir;
      case 'UPDATED_AT':
        return ((a.updatedAt ?? 0) - (b.updatedAt ?? 0)) * dir;
      case 'POPULARITY':
      case 'SEARCH_MATCH':
      default:
        return ((a.popularity ?? 0) - (b.popularity ?? 0)) * dir;
    }
  });
}

export function filterAndSortUserEntries(
  entries: UserListEntry[],
  filters: FilterState
): UserListEntry[] {
  const filtered = entries.filter((entry) => {
    if (filters.userListStatuses.length > 0) {
      if (!filters.userListStatuses.includes(entry.status)) return false;
    }
    if (filters.userListStatusesExclude.length > 0) {
      if (filters.userListStatusesExclude.includes(entry.status)) return false;
    }
    return matchesMediaFilters(entry.media, filters);
  });

  const dir = filters.sortDirection === 'ASC' ? 1 : -1;
  return filtered.sort((a, b) => {
    switch (filters.userSortField) {
      case 'USER_SCORE':
        return ((a.score ?? 0) - (b.score ?? 0)) * dir;
      case 'USER_PROGRESS':
        return ((a.progress ?? 0) - (b.progress ?? 0)) * dir;
      case 'USER_UPDATED':
        return ((a.updatedAt ?? 0) - (b.updatedAt ?? 0)) * dir;
      case 'SCORE':
        return ((a.media.averageScore ?? -1) - (b.media.averageScore ?? -1)) * dir;
      case 'TITLE':
        return getPrimaryTitle(a.media).localeCompare(getPrimaryTitle(b.media)) * dir;
      case 'START_DATE':
        return (
          (fuzzyDateToNumber(a.media.startDate) - fuzzyDateToNumber(b.media.startDate)) * dir
        );
      case 'EPISODES': {
        const lenA = a.media.type === 'ANIME' ? a.media.episodes ?? 0 : a.media.chapters ?? 0;
        const lenB = b.media.type === 'ANIME' ? b.media.episodes ?? 0 : b.media.chapters ?? 0;
        return (lenA - lenB) * dir;
      }
      case 'POPULARITY':
      default:
        return ((a.media.popularity ?? 0) - (b.media.popularity ?? 0)) * dir;
    }
  });
}

export function filterAndSortRecommendations(
  items: RecommendationItem[],
  filters: FilterState
): RecommendationItem[] {
  const filtered = items.filter((item) => matchesMediaFilters(item.media, filters));
  const dir = filters.sortDirection === 'ASC' ? 1 : -1;

  return filtered.sort((a, b) => {
    switch (filters.recommendationSortField) {
      case 'SCORE':
        return ((a.media.averageScore ?? -1) - (b.media.averageScore ?? -1)) * dir;
      case 'POPULARITY':
        return ((a.media.popularity ?? 0) - (b.media.popularity ?? 0)) * dir;
      case 'START_DATE':
        return (
          (fuzzyDateToNumber(a.media.startDate) - fuzzyDateToNumber(b.media.startDate)) * dir
        );
      case 'EPISODES': {
        const lenA = a.media.type === 'ANIME' ? a.media.episodes ?? 0 : a.media.chapters ?? 0;
        const lenB = b.media.type === 'ANIME' ? b.media.episodes ?? 0 : b.media.chapters ?? 0;
        return (lenA - lenB) * dir;
      }
      case 'TITLE':
        return getPrimaryTitle(a.media).localeCompare(getPrimaryTitle(b.media)) * dir;
      case 'RELEVANCE':
      default:
        return (a.relevanceScore - b.relevanceScore) * dir;
    }
  });
}
