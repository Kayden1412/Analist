export type MediaType = 'ANIME' | 'MANGA';

export type MediaFormat =
  | 'TV'
  | 'TV_SHORT'
  | 'MOVIE'
  | 'SPECIAL'
  | 'OVA'
  | 'ONA'
  | 'MUSIC'
  | 'MANGA'
  | 'NOVEL'
  | 'ONE_SHOT';

export type MediaStatus =
  | 'FINISHED'
  | 'RELEASING'
  | 'NOT_YET_RELEASED'
  | 'CANCELLED'
  | 'HIATUS';

export type MediaSeason = 'WINTER' | 'SPRING' | 'SUMMER' | 'FALL';

export type MediaSource =
  | 'ORIGINAL'
  | 'MANGA'
  | 'LIGHT_NOVEL'
  | 'VISUAL_NOVEL'
  | 'VIDEO_GAME'
  | 'OTHER'
  | 'NOVEL'
  | 'DOUJINSHI'
  | 'ANIME'
  | 'WEB_NOVEL'
  | 'LIVE_ACTION'
  | 'GAME'
  | 'COMIC'
  | 'MULTIMEDIA_PROJECT'
  | 'PICTURE_BOOK';

export type CountryCode = 'JP' | 'KR' | 'CN' | 'TW';

export type UserListStatus =
  | 'CURRENT'
  | 'PLANNING'
  | 'COMPLETED'
  | 'DROPPED'
  | 'PAUSED'
  | 'REPEATING';

export type CatalogSortField =
  | 'POPULARITY'
  | 'SCORE'
  | 'TRENDING'
  | 'FAVOURITES'
  | 'START_DATE'
  | 'END_DATE'
  | 'EPISODES'
  | 'CHAPTERS'
  | 'VOLUMES'
  | 'DURATION'
  | 'TITLE_ROMAJI'
  | 'TITLE_ENGLISH'
  | 'UPDATED_AT'
  | 'SEARCH_MATCH';

export type UserListSortField =
  | 'USER_SCORE'
  | 'USER_PROGRESS'
  | 'USER_UPDATED'
  | 'POPULARITY'
  | 'SCORE'
  | 'TITLE'
  | 'START_DATE'
  | 'EPISODES';

export type RecommendationSortField =
  | 'RELEVANCE'
  | 'SCORE'
  | 'POPULARITY'
  | 'START_DATE'
  | 'EPISODES'
  | 'TITLE';

export type SortDirection = 'DESC' | 'ASC';

export type ViewMode = 'grid' | 'list' | 'table';

export type AppSection = 'catalog' | 'seasonal' | 'userlist' | 'recommendations' | 'saved';

export interface FuzzyDate {
  year: number | null;
  month: number | null;
  day: number | null;
}

export interface MediaTitle {
  romaji: string | null;
  english: string | null;
  native: string | null;
}

export interface MediaCoverImage {
  extraLarge: string | null;
  large: string | null;
  medium: string | null;
  color: string | null;
}

export interface MediaStudio {
  id: number;
  name: string;
  isAnimationStudio: boolean;
}

export interface StudioFilterOption {
  id: number;
  name: string;
  isAnimationStudio?: boolean;
}

export interface MediaTag {
  id?: number;
  name: string;
  description?: string;
  category?: string;
  rank?: number;
  isMediaSpoiler?: boolean;
  isAdult?: boolean;
}

export interface AiringSchedule {
  episode: number;
  timeUntilAiring: number;
  airingAt: number;
}

export interface MediaRelationEdge {
  relationType: string;
  node: {
    id: number;
    type: MediaType;
    format: MediaFormat | null;
    status: MediaStatus | null;
    title: MediaTitle;
    coverImage: MediaCoverImage;
  };
}

export interface MediaTrailer {
  id: string;
  site: string;
  thumbnail: string | null;
}

export interface AniListMedia {
  id: number;
  idMal: number | null;
  type: MediaType;
  title: MediaTitle;
  format: MediaFormat | null;
  status: MediaStatus | null;
  description: string | null;
  startDate: FuzzyDate | null;
  endDate: FuzzyDate | null;
  season: MediaSeason | null;
  seasonYear: number | null;
  episodes: number | null;
  duration: number | null;
  chapters: number | null;
  volumes: number | null;
  countryOfOrigin: CountryCode | string | null;
  source: MediaSource | null;
  isAdult: boolean;
  genres: string[];
  synonyms: string[];
  averageScore: number | null;
  meanScore: number | null;
  popularity: number | null;
  trending: number | null;
  favourites: number | null;
  coverImage: MediaCoverImage;
  bannerImage: string | null;
  siteUrl: string;
  updatedAt: number | null;
  nextAiringEpisode: AiringSchedule | null;
  studios?: {
    nodes: MediaStudio[];
  };
  tags?: MediaTag[];
  trailer?: MediaTrailer | null;
  relations?: {
    edges: MediaRelationEdge[];
  };
}

export interface UserListEntry {
  id: number;
  status: UserListStatus;
  score: number;
  progress: number;
  progressVolumes: number | null;
  repeat: number;
  priority: number;
  notes: string | null;
  updatedAt: number;
  startedAt: FuzzyDate | null;
  completedAt: FuzzyDate | null;
  listName: string;
  media: AniListMedia;
}

export interface AniListUserProfile {
  id: number;
  name: string;
  avatar: {
    medium: string | null;
    large: string | null;
  } | null;
  siteUrl: string;
  statistics?: {
    anime?: {
      count: number;
      episodesWatched: number;
      meanScore: number;
    };
    manga?: {
      count: number;
      chaptersRead: number;
      meanScore: number;
    };
  };
}

export interface PageInfo {
  total: number;
  perPage: number;
  currentPage: number;
  lastPage: number;
  hasNextPage: boolean;
}

export interface RecommendationItem {
  media: AniListMedia;
  seedTitles: string[];
  communityRating: number;
  relevanceScore: number;
  matchedGenres: string[];
  reasonText: string;
}

export interface FilterState {
  type: MediaType;
  search: string;
  genresInclude: string[];
  genresExclude: string[];
  tagsInclude: string[];
  tagsExclude: string[];
  formats: MediaFormat[];
  formatsExclude: MediaFormat[];
  statuses: MediaStatus[];
  statusesExclude: MediaStatus[];
  season: MediaSeason | '';
  year: string;
  yearFrom: string;
  yearTo: string;
  countriesInclude: CountryCode[];
  countriesExclude: CountryCode[];
  sources: MediaSource[];
  studio: StudioFilterOption | null;
  minScore: number;
  maxScore: number;
  minLength: string;
  maxLength: string;
  userListStatuses: UserListStatus[];
  userListStatusesExclude: UserListStatus[];
  sortField: CatalogSortField;
  sortDirection: SortDirection;
  userSortField: UserListSortField;
  recommendationSortField: RecommendationSortField;
}
