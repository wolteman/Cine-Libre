export type MediaKind = 'movie' | 'series' | 'premiere';

export type LicenseType =
  | 'Dominio Público'
  | 'Creative Commons'
  | 'Estreno Open-Source'
  | 'Cartelera / Tráiler Oficial';

export interface EpisodeItem {
  id: string;
  number: number;
  season: number;
  title: string;
  duration: string;
  synopsis: string;
  archiveId?: string;
  directVideoUrl?: string;
}

export interface MediaItem {
  id: string;
  title: string;
  originalTitle?: string;
  kind: MediaKind;
  year: number;
  duration: string;
  genre: string;
  genres: string[];
  directorOrCreator: string;
  cast?: string[];
  synopsis: string;
  license: LicenseType;
  language: string;
  rating: string;
  posterUrl?: string;
  backdropUrl?: string;
  archiveId?: string;
  directVideoUrl?: string;
  trailerYoutubeId?: string;
  whereToWatch?: string;
  releaseDateLabel?: string;
  accentHue: string;
  episodes?: EpisodeItem[];
  isFeatured?: boolean;
  isLiveArchive?: boolean;
}

export interface WatchProgress {
  mediaId: string;
  episodeId?: string;
  currentTime: number;
  duration: number;
  updatedAt: number;
}

export type NavSection = 'inicio' | 'peliculas' | 'series' | 'estrenos' | 'milista';
