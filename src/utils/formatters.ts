import type {
  AniListMedia,
  FuzzyDate,
  MediaFormat,
  MediaSeason,
  MediaSource,
  MediaStatus,
  UserListStatus,
} from '../types/anilist';

export function getPrimaryTitle(media: Pick<AniListMedia, 'title'>): string {
  return media.title.english || media.title.romaji || media.title.native || 'Untitled';
}

export function getSecondaryTitle(media: Pick<AniListMedia, 'title'>): string | null {
  const primary = getPrimaryTitle(media);
  if (media.title.romaji && media.title.romaji !== primary) return media.title.romaji;
  if (media.title.native && media.title.native !== primary) return media.title.native;
  return null;
}

export function formatMediaFormat(format: MediaFormat | null): string {
  switch (format) {
    case 'TV':
      return 'TV';
    case 'TV_SHORT':
      return 'TV Short';
    case 'MOVIE':
      return 'Movie';
    case 'SPECIAL':
      return 'Special';
    case 'OVA':
      return 'OVA';
    case 'ONA':
      return 'ONA';
    case 'MUSIC':
      return 'Music';
    case 'MANGA':
      return 'Manga';
    case 'NOVEL':
      return 'Light Novel';
    case 'ONE_SHOT':
      return 'One-shot';
    default:
      return '—';
  }
}

export function formatMediaStatus(status: MediaStatus | null): string {
  switch (status) {
    case 'RELEASING':
      return 'Releasing';
    case 'FINISHED':
      return 'Finished';
    case 'NOT_YET_RELEASED':
      return 'Not Yet Released';
    case 'HIATUS':
      return 'Hiatus';
    case 'CANCELLED':
      return 'Cancelled';
    default:
      return '—';
  }
}

export function formatSeason(season: MediaSeason | null, year: number | null): string {
  if (!season && !year) return '—';
  const seasonMap: Record<MediaSeason, string> = {
    WINTER: 'Winter',
    SPRING: 'Spring',
    SUMMER: 'Summer',
    FALL: 'Fall',
  };
  if (season && year) return `${seasonMap[season]} ${year}`;
  return year ? String(year) : season ? seasonMap[season] : '—';
}

export function formatFuzzyDate(date: FuzzyDate | null | undefined): string {
  if (!date || !date.year) return '—';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  if (date.month && date.day) {
    return `${months[date.month - 1] ?? date.month} ${date.day}, ${date.year}`;
  }
  if (date.month) {
    return `${months[date.month - 1] ?? date.month} ${date.year}`;
  }
  return String(date.year);
}

export function formatSource(source: MediaSource | null): string {
  switch (source) {
    case 'ORIGINAL':
      return 'Original';
    case 'MANGA':
      return 'Manga';
    case 'LIGHT_NOVEL':
      return 'Light Novel';
    case 'WEB_NOVEL':
      return 'Web Novel';
    case 'VISUAL_NOVEL':
      return 'Visual Novel';
    case 'VIDEO_GAME':
      return 'Video Game';
    case 'NOVEL':
      return 'Novel';
    case 'COMIC':
      return 'Comic';
    case 'DOUJINSHI':
      return 'Doujinshi';
    case 'ANIME':
      return 'Anime';
    case 'LIVE_ACTION':
      return 'Live Action';
    case 'GAME':
      return 'Game';
    case 'MULTIMEDIA_PROJECT':
      return 'Multimedia';
    case 'PICTURE_BOOK':
      return 'Picture Book';
    case 'OTHER':
      return 'Other';
    default:
      return '—';
  }
}

export function formatUserListStatus(status: UserListStatus): string {
  switch (status) {
    case 'CURRENT':
      return 'Current';
    case 'PLANNING':
      return 'Planning';
    case 'COMPLETED':
      return 'Completed';
    case 'PAUSED':
      return 'Paused';
    case 'DROPPED':
      return 'Dropped';
    case 'REPEATING':
      return 'Repeating';
    default:
      return status;
  }
}

export function formatLength(media: Pick<AniListMedia, 'type' | 'episodes' | 'chapters' | 'volumes'>): string {
  if (media.type === 'ANIME') {
    return media.episodes ? `${media.episodes} Eps` : '? Eps';
  }
  if (media.chapters) return `${media.chapters} Ch`;
  if (media.volumes) return `${media.volumes} Vol`;
  return '? Ch';
}

export function formatCompactNumber(num: number | null | undefined): string {
  if (num == null) return '—';
  return new Intl.NumberFormat('en-US').format(num);
}

export function formatCountdown(seconds: number): string {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

export function sanitizeSynopsisToParagraphs(raw: string | null): string[] {
  if (!raw) return [];
  const normalized = raw
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&hellip;/g, '…')
    .replace(/&nbsp;/g, ' ');

  return normalized
    .split(/\n{2,}|\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}
