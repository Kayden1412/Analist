import type {
  CatalogSortField,
  CountryCode,
  FilterState,
  MediaFormat,
  MediaSeason,
  MediaSource,
  MediaStatus,
  UserListSortField,
  UserListStatus,
} from '../types/anilist';

export const DEFAULT_GENRES: string[] = [
  'Action',
  'Adventure',
  'Comedy',
  'Drama',
  'Ecchi',
  'Fantasy',
  'Horror',
  'Mahou Shoujo',
  'Mecha',
  'Music',
  'Mystery',
  'Psychological',
  'Romance',
  'Sci-Fi',
  'Slice of Life',
  'Sports',
  'Supernatural',
  'Thriller',
];

export const POPULAR_TAGS: string[] = [
  'Isekai',
  'Time Travel',
  'School',
  'Revenge',
  'Magic',
  'Swordplay',
  'Cyberpunk',
  'Post-Apocalyptic',
  'Iyashikei',
  'Shounen',
  'Seinen',
  'Shoujo',
  'Josei',
  'Gore',
  'Survival',
  'Military',
  'Historical',
  'Parody',
  'Super Power',
  'Demons',
  'Vampire',
  'Mecha',
  'Space',
  'Music',
];

export const ANIME_FORMATS: { value: MediaFormat; label: string }[] = [
  { value: 'TV', label: 'TV Series' },
  { value: 'TV_SHORT', label: 'TV Short' },
  { value: 'MOVIE', label: 'Movie' },
  { value: 'OVA', label: 'OVA' },
  { value: 'ONA', label: 'ONA' },
  { value: 'SPECIAL', label: 'Special' },
  { value: 'MUSIC', label: 'Music' },
];

export const MANGA_FORMATS: { value: MediaFormat; label: string }[] = [
  { value: 'MANGA', label: 'Manga' },
  { value: 'NOVEL', label: 'Light Novel' },
  { value: 'ONE_SHOT', label: 'One-shot' },
];

export const MEDIA_STATUSES: { value: MediaStatus; label: string }[] = [
  { value: 'RELEASING', label: 'Releasing' },
  { value: 'FINISHED', label: 'Finished' },
  { value: 'NOT_YET_RELEASED', label: 'Not Yet Released' },
  { value: 'HIATUS', label: 'Hiatus' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export const MEDIA_SEASONS: { value: MediaSeason; label: string }[] = [
  { value: 'WINTER', label: 'Winter (Jan–Mar)' },
  { value: 'SPRING', label: 'Spring (Apr–Jun)' },
  { value: 'SUMMER', label: 'Summer (Jul–Sep)' },
  { value: 'FALL', label: 'Fall (Oct–Dec)' },
];

export const COUNTRIES: { value: CountryCode; label: string }[] = [
  { value: 'JP', label: 'Japan (JP)' },
  { value: 'KR', label: 'South Korea (KR)' },
  { value: 'CN', label: 'China (CN)' },
  { value: 'TW', label: 'Taiwan (TW)' },
];

export const MEDIA_SOURCES: { value: MediaSource; label: string }[] = [
  { value: 'ORIGINAL', label: 'Original' },
  { value: 'MANGA', label: 'Manga' },
  { value: 'LIGHT_NOVEL', label: 'Light Novel' },
  { value: 'WEB_NOVEL', label: 'Web Novel' },
  { value: 'VISUAL_NOVEL', label: 'Visual Novel' },
  { value: 'VIDEO_GAME', label: 'Video Game' },
  { value: 'NOVEL', label: 'Novel' },
  { value: 'COMIC', label: 'Comic' },
  { value: 'DOUJINSHI', label: 'Doujinshi' },
  { value: 'ANIME', label: 'Anime' },
  { value: 'OTHER', label: 'Other' },
];

export const USER_LIST_STATUSES: { value: UserListStatus; label: string }[] = [
  { value: 'CURRENT', label: 'Watching / Reading' },
  { value: 'PLANNING', label: 'Planning' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'PAUSED', label: 'Paused' },
  { value: 'DROPPED', label: 'Dropped' },
  { value: 'REPEATING', label: 'Repeating' },
];

export const CATALOG_SORT_OPTIONS: {
  value: CatalogSortField;
  label: string;
  animeOnly?: boolean;
  mangaOnly?: boolean;
  searchOnly?: boolean;
}[] = [
  { value: 'POPULARITY', label: 'Popularity' },
  { value: 'SCORE', label: 'Average Score' },
  { value: 'TRENDING', label: 'Trending' },
  { value: 'FAVOURITES', label: 'Favorites' },
  { value: 'START_DATE', label: 'Release Date' },
  { value: 'END_DATE', label: 'End Date' },
  { value: 'EPISODES', label: 'Episode Count', animeOnly: true },
  { value: 'DURATION', label: 'Episode Duration', animeOnly: true },
  { value: 'CHAPTERS', label: 'Chapter Count', mangaOnly: true },
  { value: 'VOLUMES', label: 'Volume Count', mangaOnly: true },
  { value: 'TITLE_ROMAJI', label: 'Title (Romaji)' },
  { value: 'TITLE_ENGLISH', label: 'Title (English)' },
  { value: 'UPDATED_AT', label: 'Last Updated' },
  { value: 'SEARCH_MATCH', label: 'Search Relevance', searchOnly: true },
];

export const USER_LIST_SORT_OPTIONS: { value: UserListSortField; label: string }[] = [
  { value: 'USER_SCORE', label: 'User Score' },
  { value: 'USER_PROGRESS', label: 'Progress' },
  { value: 'USER_UPDATED', label: 'Last Updated' },
  { value: 'SCORE', label: 'Community Score' },
  { value: 'POPULARITY', label: 'Popularity' },
  { value: 'TITLE', label: 'Title' },
  { value: 'START_DATE', label: 'Release Date' },
  { value: 'EPISODES', label: 'Episodes / Chapters' },
];

export const RECOMMENDATION_SORT_OPTIONS: { value: 'RELEVANCE' | 'SCORE' | 'POPULARITY' | 'START_DATE' | 'EPISODES' | 'TITLE'; label: string }[] = [
  { value: 'RELEVANCE', label: 'Relevance to Your List' },
  { value: 'SCORE', label: 'Community Score' },
  { value: 'POPULARITY', label: 'Popularity' },
  { value: 'START_DATE', label: 'Release Date' },
  { value: 'EPISODES', label: 'Episodes / Chapters' },
  { value: 'TITLE', label: 'Title' },
];

export function getCurrentAnimeSeason(): { season: MediaSeason; year: number } {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  if (month >= 1 && month <= 3) return { season: 'WINTER', year };
  if (month >= 4 && month <= 6) return { season: 'SPRING', year };
  if (month >= 7 && month <= 9) return { season: 'SUMMER', year };
  return { season: 'FALL', year };
}

export const INITIAL_FILTERS: FilterState = {
  type: 'ANIME',
  search: '',
  genresInclude: [],
  genresExclude: [],
  tagsInclude: [],
  tagsExclude: [],
  formats: [],
  formatsExclude: [],
  statuses: [],
  statusesExclude: [],
  season: '',
  year: '',
  yearFrom: '',
  yearTo: '',
  countriesInclude: [],
  countriesExclude: [],
  sources: [],
  studio: null,
  minScore: 0,
  maxScore: 100,
  minLength: '',
  maxLength: '',
  userListStatuses: [],
  userListStatusesExclude: [],
  sortField: 'POPULARITY',
  sortDirection: 'DESC',
  userSortField: 'USER_SCORE',
  recommendationSortField: 'RELEVANCE',
};
