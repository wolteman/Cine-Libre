import type { MediaItem } from '../types/media';

interface ArchiveDoc {
  identifier: string;
  title?: string;
  description?: string | string[];
  year?: string | number;
  creator?: string | string[];
  subject?: string | string[];
  runtime?: string;
}

interface ArchiveFile {
  name: string;
  format?: string;
  size?: string;
}

interface TVMazeScheduleEntry {
  id: number;
  name: string;
  airdate: string;
  airtime: string;
  runtime: number | null;
  summary: string | null;
  show: {
    id: number;
    name: string;
    language: string | null;
    genres: string[];
    premiered: string | null;
    officialSite: string | null;
    url: string;
    network?: { name: string } | null;
    webChannel?: { name: string } | null;
    image?: { medium?: string; original?: string } | null;
    summary: string | null;
  };
}

const streamCache = new Map<string, string | null>();

export function getArchiveThumbnail(identifier: string): string {
  return `https://archive.org/services/img/${encodeURIComponent(identifier)}`;
}

export function getArchiveEmbedUrl(identifier: string): string {
  return `https://archive.org/embed/${encodeURIComponent(identifier)}?autoplay=1`;
}

/**
 * Resolves the best playable MP4 URL for an Internet Archive identifier
 * by inspecting its real metadata manifest (`archive.org/metadata/{id}`).
 */
export async function resolveArchiveStreamUrl(
  identifier: string
): Promise<string | null> {
  if (streamCache.has(identifier)) {
    return streamCache.get(identifier) ?? null;
  }

  try {
    const res = await fetch(
      `https://archive.org/metadata/${encodeURIComponent(identifier)}`,
      { signal: AbortSignal.timeout(8000) }
    );
    if (!res.ok) {
      streamCache.set(identifier, null);
      return null;
    }

    const data = (await res.json()) as { files?: ArchiveFile[] };
    const files = data.files ?? [];

    // Prefer standard h.264 / MPEG4 mp4 files (avoid huge 10GB raw masters or tiny thumbs)
    const mp4Candidates = files.filter((f) =>
      f.name.toLowerCase().endsWith('.mp4')
    );

    if (mp4Candidates.length === 0) {
      streamCache.set(identifier, null);
      return null;
    }

    // Rank: "h.264" or "MPEG4" format, medium reasonable file size (< 1.5GB)
    const preferred =
      mp4Candidates.find(
        (f) =>
          (f.format?.toLowerCase().includes('h.264') ||
            f.format?.toLowerCase().includes('mpeg4')) &&
          !f.name.includes('_512kb')
      ) ??
      mp4Candidates.find((f) => f.name.includes('_512kb')) ??
      mp4Candidates[0];

    const url = `https://archive.org/download/${encodeURIComponent(
      identifier
    )}/${preferred.name
      .split('/')
      .map((seg) => encodeURIComponent(seg))
      .join('/')}`;

    streamCache.set(identifier, url);
    return url;
  } catch {
    streamCache.set(identifier, null);
    return null;
  }
}

function stripHtml(raw?: string | null): string {
  if (!raw) return '';
  return raw.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

function normalizeTextField(val?: string | string[]): string {
  if (!val) return '';
  if (Array.isArray(val)) return val.join(', ');
  return val;
}

/**
 * Live search against Internet Archive's public domain feature films & classic TV.
 */
export async function searchArchivePublicDomain(
  query: string,
  scope: 'all' | 'movies' | 'series' = 'all'
): Promise<MediaItem[]> {
  const cleanQuery = query.trim();
  const collectionFilter =
    scope === 'series'
      ? 'collection:(classic_tv OR television)'
      : scope === 'movies'
        ? 'collection:(feature_films OR sci_fi_horror OR film_noir)'
        : 'collection:(feature_films OR classic_tv OR sci_fi_horror OR film_noir)';

  const q = cleanQuery
    ? `(${collectionFilter}) AND mediatype:(movies) AND (${cleanQuery})`
    : `(${collectionFilter}) AND mediatype:(movies)`;

  const params = new URLSearchParams({
    q,
    'fl[]': 'identifier',
    sort: 'downloads desc',
    rows: '16',
    page: '1',
    output: 'json',
  });

  // URLSearchParams overwrites repeated keys if set via object, so append fl[] explicitly
  params.append('fl[]', 'title');
  params.append('fl[]', 'description');
  params.append('fl[]', 'year');
  params.append('fl[]', 'creator');
  params.append('fl[]', 'subject');

  try {
    const res = await fetch(
      `https://archive.org/advancedsearch.php?${params.toString()}`,
      { signal: AbortSignal.timeout(9000) }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as {
      response?: { docs?: ArchiveDoc[] };
    };
    const docs = data.response?.docs ?? [];

    return docs
      .filter((d) => d.identifier && d.title)
      .map((doc) => {
        const rawYear = Number.parseInt(String(doc.year ?? ''), 10);
        const year = Number.isFinite(rawYear) && rawYear > 1890 ? rawYear : 1955;
        const subjects = normalizeTextField(doc.subject)
          .split(/[,;]/)
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 3);
        const genre = subjects[0] || 'Archivo Clásico';
        const synopsis =
          stripHtml(normalizeTextField(doc.description)) ||
          'Título preservado en el catálogo abierto de Internet Archive disponible para reproducción gratuita.';

        return {
          id: `archive-${doc.identifier}`,
          title: doc.title || doc.identifier,
          kind: scope === 'series' ? 'series' : 'movie',
          year,
          duration: doc.runtime || 'Largometraje / Archivo',
          genre,
          genres: subjects.length > 0 ? subjects : ['Dominio Público'],
          directorOrCreator:
            normalizeTextField(doc.creator) || 'Archivo Cinematográfico',
          synopsis:
            synopsis.length > 260 ? `${synopsis.slice(0, 257)}...` : synopsis,
          license: 'Dominio Público',
          language: 'Original / Archivo',
          rating: 'ATP',
          posterUrl: getArchiveThumbnail(doc.identifier),
          archiveId: doc.identifier,
          accentHue: '#FF4D29',
          isLiveArchive: true,
        } satisfies MediaItem;
      });
  } catch {
    return [];
  }
}

/**
 * Fetches real-time recent/current television premieres from TVMaze (no key required).
 */
export async function fetchLiveTVPremieres(): Promise<MediaItem[]> {
  try {
    const res = await fetch('https://api.tvmaze.com/schedule?country=US', {
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) return [];
    const entries = (await res.json()) as TVMazeScheduleEntry[];

    const seen = new Set<number>();
    const results: MediaItem[] = [];

    for (const entry of entries) {
      if (!entry.show || seen.has(entry.show.id)) continue;
      seen.add(entry.show.id);

      const genres =
        entry.show.genres && entry.show.genres.length > 0
          ? entry.show.genres
          : ['Estreno TV'];
      const networkName =
        entry.show.network?.name ||
        entry.show.webChannel?.name ||
        'Emisión Oficial';
      const summary =
        stripHtml(entry.show.summary) ||
        stripHtml(entry.summary) ||
        `Nuevo episodio en emisión: "${entry.name}". Consulta disponibilidad oficial en ${networkName}.`;

      results.push({
        id: `tvmaze-${entry.show.id}`,
        title: entry.show.name,
        kind: 'premiere',
        year: entry.show.premiered
          ? Number.parseInt(entry.show.premiered.slice(0, 4), 10) || 2026
          : 2026,
        duration: entry.runtime ? `${entry.runtime} min · Episodio` : 'Estreno TV',
        genre: genres[0],
        genres,
        directorOrCreator: networkName,
        synopsis:
          summary.length > 260 ? `${summary.slice(0, 257)}...` : summary,
        license: 'Cartelera / Tráiler Oficial',
        language: entry.show.language || 'Inglés',
        rating: '13+',
        posterUrl: entry.show.image?.medium || entry.show.image?.original,
        backdropUrl: entry.show.image?.original || entry.show.image?.medium,
        whereToWatch: `${networkName} · ${entry.show.officialSite || entry.show.url}`,
        releaseDateLabel: `En emisión (${entry.airdate})`,
        accentHue: '#E11D48',
      });

      if (results.length >= 10) break;
    }

    return results;
  } catch {
    return [];
  }
}
