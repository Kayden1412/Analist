import { DEFAULT_GENRES, POPULAR_TAGS } from '../constants/filters';
import type {
  AniListMedia,
  AniListUserProfile,
  CatalogSortField,
  FilterState,
  MediaTag,
  MediaType,
  PageInfo,
  RecommendationItem,
  SortDirection,
  StudioFilterOption,
  UserListEntry,
  UserListStatus,
} from '../types/anilist';
import { getPrimaryTitle } from '../utils/formatters';
import { matchesMediaFilters, sortMediaLocally } from '../utils/localFilterSort';

const ANILIST_ENDPOINT = 'https://graphql.anilist.co';

const MEDIA_FRAGMENT = `
  id
  idMal
  type
  title {
    romaji
    english
    native
  }
  format
  status
  description(asHtml: false)
  startDate {
    year
    month
    day
  }
  endDate {
    year
    month
    day
  }
  season
  seasonYear
  episodes
  duration
  chapters
  volumes
  countryOfOrigin
  source
  isAdult
  genres
  synonyms
  averageScore
  meanScore
  popularity
  trending
  favourites
  coverImage {
    extraLarge
    large
    medium
    color
  }
  bannerImage
  siteUrl
  updatedAt
  nextAiringEpisode {
    episode
    timeUntilAiring
    airingAt
  }
  studios(isMain: true) {
    nodes {
      id
      name
      isAnimationStudio
    }
  }
  tags {
    id
    name
    category
    rank
    isMediaSpoiler
    isAdult
  }
`;

const MEDIA_DETAIL_QUERY = `
  query ($id: Int) {
    Media(id: $id) {
      ${MEDIA_FRAGMENT}
      trailer {
        id
        site
        thumbnail
      }
      relations {
        edges {
          relationType(version: 2)
          node {
            id
            type
            format
            status
            title {
              romaji
              english
              native
            }
            coverImage {
              extraLarge
              large
              medium
              color
            }
          }
        }
      }
    }
  }
`;

const CATALOG_QUERY = `
  query (
    $page: Int,
    $perPage: Int,
    $type: MediaType,
    $search: String,
    $sort: [MediaSort],
    $genre_in: [String],
    $genre_not_in: [String],
    $tag_in: [String],
    $tag_not_in: [String],
    $format_in: [MediaFormat],
    $format_not_in: [MediaFormat],
    $status_in: [MediaStatus],
    $status_not_in: [MediaStatus],
    $season: MediaSeason,
    $seasonYear: Int,
    $startDate_greater: FuzzyDateInt,
    $startDate_lesser: FuzzyDateInt,
    $countryOfOrigin_in: [CountryCode],
    $countryOfOrigin_not_in: [CountryCode],
    $source_in: [MediaSource],
    $averageScore_greater: Int,
    $averageScore_lesser: Int,
    $episodes_greater: Int,
    $episodes_lesser: Int,
    $chapters_greater: Int,
    $chapters_lesser: Int,
    $isAdult: Boolean
  ) {
    Page(page: $page, perPage: $perPage) {
      pageInfo {
        total
        perPage
        currentPage
        lastPage
        hasNextPage
      }
      media(
        type: $type,
        search: $search,
        sort: $sort,
        genre_in: $genre_in,
        genre_not_in: $genre_not_in,
        tag_in: $tag_in,
        tag_not_in: $tag_not_in,
        format_in: $format_in,
        format_not_in: $format_not_in,
        status_in: $status_in,
        status_not_in: $status_not_in,
        season: $season,
        seasonYear: $seasonYear,
        startDate_greater: $startDate_greater,
        startDate_lesser: $startDate_lesser,
        countryOfOrigin_in: $countryOfOrigin_in,
        countryOfOrigin_not_in: $countryOfOrigin_not_in,
        source_in: $source_in,
        averageScore_greater: $averageScore_greater,
        averageScore_lesser: $averageScore_lesser,
        episodes_greater: $episodes_greater,
        episodes_lesser: $episodes_lesser,
        chapters_greater: $chapters_greater,
        chapters_lesser: $chapters_lesser,
        isAdult: $isAdult
      ) {
        ${MEDIA_FRAGMENT}
      }
    }
  }
`;

const METADATA_QUERY = `
  query {
    GenreCollection
    MediaTagCollection {
      id
      name
      description
      category
      isAdult
    }
    Page(page: 1, perPage: 30) {
      studios(sort: FAVOURITES_DESC) {
        id
        name
        isAnimationStudio
      }
    }
  }
`;

const STUDIO_SEARCH_QUERY = `
  query ($search: String, $perPage: Int) {
    Page(page: 1, perPage: $perPage) {
      studios(search: $search, sort: FAVOURITES_DESC) {
        id
        name
        isAnimationStudio
      }
    }
  }
`;

const STUDIO_MEDIA_QUERY = `
  query ($studioId: Int, $page: Int, $perPage: Int, $sort: [MediaSort]) {
    Studio(id: $studioId) {
      id
      name
      media(page: $page, perPage: $perPage, sort: $sort, isMain: true) {
        pageInfo {
          total
          perPage
          currentPage
          lastPage
          hasNextPage
        }
        nodes {
          ${MEDIA_FRAGMENT}
        }
      }
    }
  }
`;

const USER_LIST_QUERY = `
  query ($userName: String, $type: MediaType) {
    MediaListCollection(userName: $userName, type: $type) {
      user {
        id
        name
        avatar {
          medium
          large
        }
        siteUrl
        statistics {
          anime {
            count
            episodesWatched
            meanScore
          }
          manga {
            count
            chaptersRead
            meanScore
          }
        }
      }
      lists {
        name
        isCustomList
        status
        entries {
          id
          status
          score(format: POINT_100)
          progress
          progressVolumes
          repeat
          priority
          notes
          updatedAt
          startedAt {
            year
            month
            day
          }
          completedAt {
            year
            month
            day
          }
          media {
            ${MEDIA_FRAGMENT}
          }
        }
      }
    }
  }
`;

interface CacheItem<T> {
  timestamp: number;
  data: T;
}

const queryCache = new Map<string, CacheItem<unknown>>();
const CACHE_TTL_MS = 5 * 60 * 1000;

async function postGraphQL<T>(
  query: string,
  variables: Record<string, unknown>,
  signal?: AbortSignal
): Promise<T> {
  const cacheKey = JSON.stringify({ query, variables });
  const cached = queryCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data as T;
  }

  const response = await fetch(ANILIST_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ query, variables }),
    signal,
  });

  if (response.status === 429) {
    const retryAfter = response.headers.get('Retry-After');
    throw new Error(
      `AniList API rate limit reached. Please wait ${retryAfter ? `${retryAfter} seconds` : 'a moment'} and try again.`
    );
  }

  const json = (await response.json()) as {
    data?: T;
    errors?: Array<{ message: string; status?: number }>;
  };

  if (!response.ok || json.errors?.length) {
    const message = json.errors?.[0]?.message || `Failed to load data from AniList (HTTP ${response.status})`;
    if (message.toLowerCase().includes('user not found') || response.status === 404) {
      throw new Error('AniList user not found or their list is private.');
    }
    throw new Error(message);
  }

  if (!json.data) {
    throw new Error('Empty response from AniList.');
  }

  queryCache.set(cacheKey, { timestamp: Date.now(), data: json.data });
  return json.data;
}

export function toAniListMediaSort(field: CatalogSortField, direction: SortDirection): string[] {
  if (field === 'SEARCH_MATCH') {
    return ['SEARCH_MATCH', 'POPULARITY_DESC'];
  }
  const primary = direction === 'DESC' ? `${field}_DESC` : field;
  if (field !== 'POPULARITY') {
    return [primary, 'POPULARITY_DESC'];
  }
  return [primary];
}

function hasNonStudioCatalogFilters(filters: FilterState): boolean {
  return Boolean(
    filters.search.trim() ||
      filters.genresInclude.length > 0 ||
      filters.genresExclude.length > 0 ||
      filters.tagsInclude.length > 0 ||
      filters.tagsExclude.length > 0 ||
      filters.formats.length > 0 ||
      filters.formatsExclude.length > 0 ||
      filters.statuses.length > 0 ||
      filters.statusesExclude.length > 0 ||
      filters.season ||
      filters.year ||
      filters.yearFrom ||
      filters.yearTo ||
      filters.countriesInclude.length > 0 ||
      filters.countriesExclude.length > 0 ||
      filters.sources.length > 0 ||
      filters.minScore > 0 ||
      filters.maxScore < 100 ||
      filters.minLength ||
      filters.maxLength
  );
}

async function fetchStudioMedia(
  studioId: number,
  filters: FilterState,
  page: number,
  perPage: number,
  signal?: AbortSignal
): Promise<{ pageInfo: PageInfo; media: AniListMedia[] }> {
  const sort = toAniListMediaSort(filters.sortField, filters.sortDirection);
  const needsLocalFiltering = hasNonStudioCatalogFilters(filters) || filters.type !== 'ANIME';

  if (!needsLocalFiltering) {
    const ANILIST_MAX_PER_PAGE = 50;
    if (perPage <= ANILIST_MAX_PER_PAGE) {
      const data = await postGraphQL<{
        Studio: {
          media: {
            pageInfo: PageInfo;
            nodes: AniListMedia[];
          };
        };
      }>(STUDIO_MEDIA_QUERY, { studioId, page, perPage, sort }, signal);

      const nodes = (data.Studio?.media?.nodes || []).filter(
        (m) => !m.isAdult && m.type === filters.type
      );
      return {
        pageInfo: data.Studio?.media?.pageInfo || {
          total: nodes.length,
          perPage,
          currentPage: page,
          lastPage: 1,
          hasNextPage: false,
        },
        media: nodes,
      };
    }

    const startIdx = (page - 1) * perPage;
    const endIdx = page * perPage - 1;
    const firstApiPage = Math.floor(startIdx / ANILIST_MAX_PER_PAGE) + 1;
    const lastApiPage = Math.floor(endIdx / ANILIST_MAX_PER_PAGE) + 1;
    const offset = startIdx - (firstApiPage - 1) * ANILIST_MAX_PER_PAGE;

    const collected: AniListMedia[] = [];
    let firstTotal = 0;
    let lastHasNextPage = false;

    for (let apiPage = firstApiPage; apiPage <= lastApiPage; apiPage += 1) {
      const data = await postGraphQL<{
        Studio: {
          media: {
            pageInfo: PageInfo;
            nodes: AniListMedia[];
          };
        };
      }>(
        STUDIO_MEDIA_QUERY,
        { studioId, page: apiPage, perPage: ANILIST_MAX_PER_PAGE, sort },
        signal
      );

      const mediaConn = data.Studio?.media;
      if (apiPage === firstApiPage) {
        firstTotal = mediaConn?.pageInfo?.total || 0;
      }
      collected.push(...(mediaConn?.nodes || []));
      lastHasNextPage = Boolean(mediaConn?.pageInfo?.hasNextPage);
      if (!lastHasNextPage) {
        break;
      }
    }

    const sliced = collected
      .slice(offset, offset + perPage)
      .filter((m) => !m.isAdult && m.type === filters.type);
    const hasNextPage = lastHasNextPage || collected.length > offset + perPage;
    const knownExactTotal = (firstApiPage - 1) * ANILIST_MAX_PER_PAGE + collected.length;
    const total = !lastHasNextPage ? knownExactTotal : Math.max(firstTotal, knownExactTotal);
    const lastPage = Math.max(1, Math.ceil(total / perPage));

    return {
      pageInfo: {
        total,
        perPage,
        currentPage: page,
        lastPage,
        hasNextPage,
      },
      media: sliced,
    };
  }

  // Fetch up to 4 pages of 50 items from the studio and apply combined filters/sorts locally
  const collected: AniListMedia[] = [];
  const seen = new Set<number>();
  let studioPage = 1;
  let hasMore = true;

  while (hasMore && studioPage <= 4) {
    const data = await postGraphQL<{
      Studio: {
        media: {
          pageInfo: PageInfo;
          nodes: AniListMedia[];
        };
      };
    }>(
      STUDIO_MEDIA_QUERY,
      { studioId, page: studioPage, perPage: 50, sort: ['POPULARITY_DESC'] },
      signal
    );

    const batch = data.Studio?.media?.nodes || [];
    for (const item of batch) {
      if (!item.isAdult && !seen.has(item.id)) {
        seen.add(item.id);
        collected.push(item);
      }
    }
    hasMore = Boolean(data.Studio?.media?.pageInfo?.hasNextPage);
    studioPage += 1;
  }

  const filterWithoutStudio: FilterState = { ...filters, studio: null };
  const filtered = sortMediaLocally(
    collected.filter((m) => matchesMediaFilters(m, filterWithoutStudio)),
    filters
  );

  const total = filtered.length;
  const lastPage = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(page, lastPage);
  const start = (safePage - 1) * perPage;

  return {
    pageInfo: {
      total,
      perPage,
      currentPage: safePage,
      lastPage,
      hasNextPage: safePage < lastPage,
    },
    media: filtered.slice(start, start + perPage),
  };
}

export async function fetchCatalogMedia(
  filters: FilterState,
  page: number,
  perPage: number,
  signal?: AbortSignal
): Promise<{ pageInfo: PageInfo; media: AniListMedia[] }> {
  if (filters.studio) {
    return fetchStudioMedia(filters.studio.id, filters, page, perPage, signal);
  }

  const variables: Record<string, unknown> = {
    page,
    perPage,
    type: filters.type,
    sort: toAniListMediaSort(filters.sortField, filters.sortDirection),
    isAdult: false,
  };

  const trimmedSearch = filters.search.trim();
  if (trimmedSearch) {
    variables.search = trimmedSearch;
  }
  if (filters.genresInclude.length > 0) {
    variables.genre_in = filters.genresInclude;
  }
  if (filters.genresExclude.length > 0) {
    variables.genre_not_in = filters.genresExclude;
  }
  if (filters.tagsInclude.length > 0) {
    variables.tag_in = filters.tagsInclude;
  }
  if (filters.tagsExclude.length > 0) {
    variables.tag_not_in = filters.tagsExclude;
  }
  if (filters.formats.length > 0) {
    variables.format_in = filters.formats;
  }
  if (filters.formatsExclude.length > 0) {
    variables.format_not_in = filters.formatsExclude;
  }
  if (filters.statuses.length > 0) {
    variables.status_in = filters.statuses;
  }
  if (filters.statusesExclude.length > 0) {
    variables.status_not_in = filters.statusesExclude;
  }
  if (filters.type === 'ANIME' && filters.season) {
    variables.season = filters.season;
  }
  const parsedSeasonYear = Number.parseInt(filters.year, 10);
  if (filters.type === 'ANIME' && !Number.isNaN(parsedSeasonYear) && parsedSeasonYear >= 1940) {
    variables.seasonYear = parsedSeasonYear;
  } else {
    // Support year filter or year range via startDate FuzzyDateInt
    const parsedFrom = Number.parseInt(filters.yearFrom || filters.year, 10);
    const parsedTo = Number.parseInt(filters.yearTo || filters.year, 10);
    if (!Number.isNaN(parsedFrom) && parsedFrom >= 1940) {
      variables.startDate_greater = parsedFrom * 10000;
    }
    if (!Number.isNaN(parsedTo) && parsedTo >= 1940) {
      variables.startDate_lesser = parsedTo * 10000 + 1231;
    }
  }

  if (filters.countriesInclude.length > 0) {
    variables.countryOfOrigin_in = filters.countriesInclude;
  }
  if (filters.countriesExclude.length > 0) {
    variables.countryOfOrigin_not_in = filters.countriesExclude;
  }
  if (filters.sources.length > 0) {
    variables.source_in = filters.sources;
  }
  if (filters.minScore > 0) {
    variables.averageScore_greater = Math.max(0, filters.minScore - 1);
  }
  if (filters.maxScore < 100) {
    variables.averageScore_lesser = Math.min(100, filters.maxScore + 1);
  }

  const parsedMinLen = Number.parseInt(filters.minLength, 10);
  const parsedMaxLen = Number.parseInt(filters.maxLength, 10);
  if (filters.type === 'ANIME') {
    if (!Number.isNaN(parsedMinLen) && parsedMinLen > 0) {
      variables.episodes_greater = parsedMinLen - 1;
    }
    if (!Number.isNaN(parsedMaxLen) && parsedMaxLen > 0) {
      variables.episodes_lesser = parsedMaxLen + 1;
    }
  } else {
    if (!Number.isNaN(parsedMinLen) && parsedMinLen > 0) {
      variables.chapters_greater = parsedMinLen - 1;
    }
    if (!Number.isNaN(parsedMaxLen) && parsedMaxLen > 0) {
      variables.chapters_lesser = parsedMaxLen + 1;
    }
  }

  const ANILIST_MAX_PER_PAGE = 50;
  if (perPage <= ANILIST_MAX_PER_PAGE) {
    const data = await postGraphQL<{
      Page: {
        pageInfo: PageInfo;
        media: AniListMedia[];
      };
    }>(CATALOG_QUERY, variables, signal);

    return data.Page;
  }

  const startIdx = (page - 1) * perPage;
  const endIdx = page * perPage - 1;
  const firstApiPage = Math.floor(startIdx / ANILIST_MAX_PER_PAGE) + 1;
  const lastApiPage = Math.floor(endIdx / ANILIST_MAX_PER_PAGE) + 1;
  const offset = startIdx - (firstApiPage - 1) * ANILIST_MAX_PER_PAGE;

  const collected: AniListMedia[] = [];
  let firstTotal = 0;
  let lastHasNextPage = false;

  for (let apiPage = firstApiPage; apiPage <= lastApiPage; apiPage += 1) {
    const data = await postGraphQL<{
      Page: {
        pageInfo: PageInfo;
        media: AniListMedia[];
      };
    }>(
      CATALOG_QUERY,
      { ...variables, page: apiPage, perPage: ANILIST_MAX_PER_PAGE },
      signal
    );

    const pageResult = data.Page;
    if (apiPage === firstApiPage) {
      firstTotal = pageResult.pageInfo?.total || 0;
    }
    collected.push(...(pageResult.media || []));
    lastHasNextPage = Boolean(pageResult.pageInfo?.hasNextPage);
    if (!lastHasNextPage) {
      break;
    }
  }

  const media = collected.slice(offset, offset + perPage);
  const hasNextPage = lastHasNextPage || collected.length > offset + perPage;
  const knownExactTotal = (firstApiPage - 1) * ANILIST_MAX_PER_PAGE + collected.length;
  const total = !lastHasNextPage ? knownExactTotal : Math.max(firstTotal, knownExactTotal);
  const lastPage = Math.max(1, Math.ceil(total / perPage));

  return {
    pageInfo: {
      total,
      perPage,
      currentPage: page,
      lastPage,
      hasNextPage,
    },
    media,
  };
}

export async function fetchMediaDetail(id: number, signal?: AbortSignal): Promise<AniListMedia> {
  const data = await postGraphQL<{ Media: AniListMedia }>(MEDIA_DETAIL_QUERY, { id }, signal);
  return data.Media;
}

export async function searchAniListStudios(
  search: string,
  signal?: AbortSignal
): Promise<StudioFilterOption[]> {
  const q = search.trim();
  if (!q) return [];
  const data = await postGraphQL<{
    Page: {
      studios: StudioFilterOption[];
    };
  }>(STUDIO_SEARCH_QUERY, { search: q, perPage: 20 }, signal);

  return (data.Page?.studios || []).filter((s) => s.isAnimationStudio !== false);
}

export async function fetchAniListMetadata(): Promise<{
  genres: string[];
  tags: MediaTag[];
  studios: StudioFilterOption[];
}> {
  try {
    const data = await postGraphQL<{
      GenreCollection: string[];
      MediaTagCollection: MediaTag[];
      Page?: {
        studios?: StudioFilterOption[];
      };
    }>(METADATA_QUERY, {});

    const genres = (data.GenreCollection || DEFAULT_GENRES).filter(
      (g) => g.toLowerCase() !== 'hentai'
    );
    const tags = (data.MediaTagCollection || [])
      .filter((t) => !t.isAdult)
      .sort((a, b) => a.name.localeCompare(b.name));
    const studios = (data.Page?.studios || []).filter((s) => s.isAnimationStudio !== false);

    return { genres, tags, studios };
  } catch {
    return {
      genres: DEFAULT_GENRES,
      tags: POPULAR_TAGS.map((name) => ({ name })),
      studios: [],
    };
  }
}

export async function fetchUserMediaList(
  userName: string,
  type: MediaType,
  signal?: AbortSignal
): Promise<{
  user: AniListUserProfile;
  entries: UserListEntry[];
}> {
  const cleanUser = userName.trim();
  if (!cleanUser) {
    throw new Error('Please enter an AniList username first.');
  }

  const data = await postGraphQL<{
    MediaListCollection: {
      user: AniListUserProfile;
      lists: Array<{
        name: string;
        isCustomList: boolean;
        status: UserListStatus | null;
        entries: Array<Omit<UserListEntry, 'listName'>>;
      }>;
    };
  }>(USER_LIST_QUERY, { userName: cleanUser, type }, signal);

  const collection = data.MediaListCollection;
  const seenIds = new Set<number>();
  const entries: UserListEntry[] = [];

  for (const list of collection.lists || []) {
    for (const entry of list.entries || []) {
      if (!entry.media || entry.media.isAdult) continue;
      // Avoid duplicates if custom lists repeat entries
      if (!list.isCustomList && seenIds.has(entry.media.id)) continue;
      if (!list.isCustomList) {
        seenIds.add(entry.media.id);
      } else if (seenIds.has(entry.media.id)) {
        continue;
      }
      entries.push({
        ...entry,
        listName: list.name,
      });
    }
  }

  return {
    user: collection.user,
    entries,
  };
}

export async function fetchRecommendationsForUser(
  entries: UserListEntry[],
  type: MediaType,
  signal?: AbortSignal
): Promise<{
  recommendations: RecommendationItem[];
  topGenres: string[];
  seedNames: string[];
}> {
  if (entries.length === 0) {
    return { recommendations: [], topGenres: [], seedNames: [] };
  }

  const ownedIds = new Set<number>(entries.map((e) => e.media.id));

  // Build weighted genre affinity from non-dropped entries
  const genreWeights = new Map<string, number>();
  for (const entry of entries) {
    if (entry.status === 'DROPPED') continue;
    const baseWeight =
      entry.score > 0
        ? entry.score / 20
        : entry.status === 'COMPLETED' || entry.status === 'REPEATING'
        ? 3
        : entry.status === 'CURRENT'
        ? 2.5
        : 1;
    for (const genre of entry.media.genres || []) {
      genreWeights.set(genre, (genreWeights.get(genre) || 0) + baseWeight);
    }
  }

  const topGenres = Array.from(genreWeights.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([g]) => g);

  // Pick top seed titles (favor high user scores, completed/current/repeating)
  const eligibleSeeds = entries.filter((e) => e.status !== 'DROPPED' && e.status !== 'PLANNING');
  const seedPool = eligibleSeeds.length >= 3 ? eligibleSeeds : entries;

  const sortedSeeds = [...seedPool].sort((a, b) => {
    const scoreA = a.score > 0 ? a.score : (a.media.averageScore ?? 50) * 0.6;
    const scoreB = b.score > 0 ? b.score : (b.media.averageScore ?? 50) * 0.6;
    if (scoreB !== scoreA) return scoreB - scoreA;
    return (b.media.popularity ?? 0) - (a.media.popularity ?? 0);
  });

  const seeds = sortedSeeds.slice(0, 7);
  const seedNames = seeds.map((s) => getPrimaryTitle(s.media));

  // Map to aggregate recommended media
  const recMap = new Map<
    number,
    {
      media: AniListMedia;
      seedTitles: string[];
      communityRating: number;
      relevanceScore: number;
    }
  >();

  if (seeds.length > 0) {
    const seedFragments = seeds
      .map(
        (seed, idx) => `
      s${idx}: Media(id: ${seed.media.id}) {
        id
        recommendations(sort: RATING_DESC, perPage: 12) {
          nodes {
            rating
            mediaRecommendation {
              ${MEDIA_FRAGMENT}
            }
          }
        }
      }`
      )
      .join('\n');

    const batchQuery = `query {\n${seedFragments}\n}`;
    const recData = await postGraphQL<
      Record<
        string,
        {
          id: number;
          recommendations?: {
            nodes?: Array<{
              rating: number | null;
              mediaRecommendation: AniListMedia | null;
            }>;
          };
        }
      >
    >(batchQuery, {}, signal);

    seeds.forEach((seed, idx) => {
      const seedTitle = getPrimaryTitle(seed.media);
      const seedWeight = seed.score > 0 ? seed.score / 50 : 1.2;
      const nodes = recData[`s${idx}`]?.recommendations?.nodes || [];

      for (const node of nodes) {
        const recMedia = node.mediaRecommendation;
        if (!recMedia || recMedia.isAdult) continue;
        if (recMedia.type !== type) continue;
        if (ownedIds.has(recMedia.id)) continue;

        const rating = Math.max(1, node.rating ?? 1);
        const ratingContribution = Math.log10(rating + 1) * 25 * seedWeight;
        const existing = recMap.get(recMedia.id);

        if (existing) {
          if (!existing.seedTitles.includes(seedTitle)) {
            existing.seedTitles.push(seedTitle);
          }
          existing.communityRating += rating;
          // Multi-seed consensus bonus
          existing.relevanceScore += ratingContribution + 35;
        } else {
          recMap.set(recMedia.id, {
            media: recMedia,
            seedTitles: [seedTitle],
            communityRating: rating,
            relevanceScore:
              ratingContribution + ((recMedia.averageScore ?? 65) * 0.25),
          });
        }
      }
    });
  }

  // Supplement with genre-taste catalog query if user has few seed recommendations
  if (recMap.size < 18 && topGenres.length > 0) {
    const tasteQuery = `
      query ($type: MediaType, $genre_in: [String]) {
        Page(page: 1, perPage: 30) {
          media(
            type: $type,
            genre_in: $genre_in,
            sort: SCORE_DESC,
            isAdult: false
          ) {
            ${MEDIA_FRAGMENT}
          }
        }
      }
    `;
    try {
      const tasteData = await postGraphQL<{
        Page: { media: AniListMedia[] };
      }>(tasteQuery, { type, genre_in: topGenres.slice(0, 2) }, signal);

      for (const item of tasteData.Page?.media || []) {
        if (item.isAdult || ownedIds.has(item.id) || recMap.has(item.id)) continue;
        recMap.set(item.id, {
          media: item,
          seedTitles: [],
          communityRating: 0,
          relevanceScore: (item.averageScore ?? 60) * 0.4,
        });
      }
    } catch {
      // ignore fallback error if primary recommendations succeeded
    }
  }

  const topGenreSet = new Set(topGenres);
  const recommendations: RecommendationItem[] = Array.from(recMap.values())
    .map((entry) => {
      const matchedGenres = (entry.media.genres || []).filter((g) => topGenreSet.has(g));
      const genreBonus = matchedGenres.length * 8;
      const totalRelevance = entry.relevanceScore + genreBonus;

      let reasonText = '';
      if (entry.seedTitles.length > 0) {
        const previewSeeds = entry.seedTitles.slice(0, 2).join(', ');
        const extra = entry.seedTitles.length > 2 ? ` +${entry.seedTitles.length - 2} more` : '';
        reasonText = `Similar to ${previewSeeds}${extra}`;
      } else if (matchedGenres.length > 0) {
        reasonText = `Matches genres: ${matchedGenres.slice(0, 3).join(', ')}`;
      } else {
        reasonText = 'Popular on AniList';
      }

      return {
        media: entry.media,
        seedTitles: entry.seedTitles,
        communityRating: entry.communityRating,
        relevanceScore: totalRelevance,
        matchedGenres,
        reasonText,
      };
    })
    .sort((a, b) => b.relevanceScore - a.relevanceScore);

  return {
    recommendations,
    topGenres,
    seedNames,
  };
}
