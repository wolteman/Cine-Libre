import type { MediaItem, WatchProgress } from '../types/media';

const WATCHLIST_KEY = 'libretv_watchlist_v1';
const SAVED_ARCHIVE_ITEMS_KEY = 'libretv_saved_archive_items_v1';
const PROGRESS_KEY = 'libretv_progress_v1';

export function loadWatchlistIds(): string[] {
  try {
    const raw = localStorage.getItem(WATCHLIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveWatchlistIds(ids: string[]): void {
  try {
    localStorage.setItem(WATCHLIST_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSavedDynamicItems(): Record<string, MediaItem> {
  try {
    const raw = localStorage.getItem(SAVED_ARCHIVE_ITEMS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveDynamicItem(item: MediaItem): void {
  try {
    const current = loadSavedDynamicItems();
    current[item.id] = item;
    localStorage.setItem(SAVED_ARCHIVE_ITEMS_KEY, JSON.stringify(current));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadWatchProgressMap(): Record<string, WatchProgress> {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveWatchProgress(entry: WatchProgress): void {
  try {
    const map = loadWatchProgressMap();
    map[entry.mediaId] = entry;
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function removeWatchProgress(mediaId: string): void {
  try {
    const map = loadWatchProgressMap();
    delete map[mediaId];
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}
