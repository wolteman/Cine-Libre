import { ExternalLink, Film, Search } from 'lucide-react';
import type { MediaItem, WatchProgress } from '../types/media';
import { MediaPoster } from './MediaPoster';

interface MediaGridViewProps {
  heading: string;
  description: string;
  items: MediaItem[];
  genres?: readonly string[];
  activeGenre?: string;
  onSelectGenre?: (genre: string) => void;
  onSelectItem: (item: MediaItem) => void;
  onPlayItem: (item: MediaItem) => void;
  progressMap?: Record<string, WatchProgress>;
  emptyTitle?: string;
  emptySubtitle?: string;
  onOpenSearch?: () => void;
  livePremieres?: MediaItem[];
  isLoadingPremieres?: boolean;
}

export function MediaGridView({
  heading,
  description,
  items,
  genres,
  activeGenre,
  onSelectGenre,
  onSelectItem,
  onPlayItem,
  progressMap,
  emptyTitle,
  emptySubtitle,
  onOpenSearch,
  livePremieres,
  isLoadingPremieres,
}: MediaGridViewProps) {
  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-24 pb-16">
      {/* Header & filter controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/[0.08]">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white text-balance">
            {heading}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#A1A1AA] max-w-2xl">
            {description}
          </p>
        </div>

        {onOpenSearch && (
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#14141B] hover:bg-white/[0.1] border border-white/[0.1] text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto cursor-pointer"
          >
            <Search className="w-4 h-4 text-[#FF4D29]" aria-hidden="true" />
            <span>Explorar archivo completo</span>
          </button>
        )}
      </div>

      {/* Interactive genre filter tabs */}
      {genres && genres.length > 0 && onSelectGenre && (
        <div
          className="mt-6 flex items-center gap-2 overflow-x-auto no-scrollbar pb-2"
          role="tablist"
          aria-label="Filtrar por género"
        >
          {genres.map((genre) => {
            const isSelected = activeGenre === genre;
            return (
              <button
                key={genre}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectGenre(genre)}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  isSelected
                    ? 'bg-[#FF4D29] text-white border-[#FF4D29]'
                    : 'bg-[#121218] text-[#A1A1AA] border-white/[0.08] hover:text-white hover:border-white/20'
                }`}
              >
                {genre}
              </button>
            );
          })}
        </div>
      )}

      {/* Main grid */}
      {items.length > 0 ? (
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-4 gap-y-7">
          {items.map((item) => {
            const prog = progressMap?.[item.id];
            const ratio =
              prog && prog.duration > 0 ? prog.currentTime / prog.duration : undefined;

            return (
              <article key={item.id} className="group">
                <button
                  type="button"
                  onClick={() => onPlayItem(item)}
                  className="w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D29] rounded-xl"
                  aria-label={`Reproducir ${item.title}`}
                >
                  <MediaPoster item={item} progressRatio={ratio} />
                </button>

                <button
                  type="button"
                  onClick={() => onSelectItem(item)}
                  className="mt-2.5 w-full text-left cursor-pointer focus-visible:outline-none focus-visible:underline"
                >
                  <h3 className="text-sm font-semibold text-white group-hover:text-[#FF6B4A] transition-colors truncate">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#A1A1AA] truncate font-mono tabular-nums">
                    {item.year}{' '}
                    <span className="font-sans">
                      · {item.genre} · {item.license === 'Cartelera / Tráiler Oficial' ? 'Tráiler' : 'Gratis'}
                    </span>
                  </p>
                </button>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-14 py-16 px-6 rounded-2xl bg-[#111117] border border-white/[0.08] text-center max-w-xl mx-auto">
          <Film className="w-10 h-10 text-[#A1A1AA] mx-auto mb-4" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold text-white">
            {emptyTitle || 'No hay títulos en esta selección'}
          </h2>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            {emptySubtitle ||
              'Prueba seleccionando otro género o busca nuevas obras en el archivo público.'}
          </p>
        </div>
      )}

      {/* Live TV & Season Premieres section when on Estrenos tab */}
      {(isLoadingPremieres || (livePremieres && livePremieres.length > 0)) && (
        <section className="mt-14 pt-10 border-t border-white/[0.08]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                Cartelera en Emisión Hoy
              </h2>
              <p className="mt-1 text-sm text-[#A1A1AA]">
                Estrenos y episodios recientes obtenidos en directo desde TVMaze con ficha y plataforma oficial.
              </p>
            </div>
          </div>

          {isLoadingPremieres ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-28 rounded-xl bg-[#121218] border border-white/[0.06] animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {livePremieres?.map((show) => (
                <article
                  key={show.id}
                  className="flex gap-4 p-3.5 rounded-xl bg-[#121218] border border-white/[0.08] hover:border-white/20 transition-colors"
                >
                  <div className="w-20 shrink-0">
                    <MediaPoster item={show} showPlayHover={false} />
                  </div>
                  <div className="min-w-0 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs text-[#FF6B4A] font-medium truncate">
                        {show.releaseDateLabel}
                      </p>
                      <h3 className="mt-0.5 text-sm font-semibold text-white truncate">
                        {show.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#A1A1AA] line-clamp-2">
                        {show.synopsis}
                      </p>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-xs text-[#A1A1AA] truncate">
                        {show.directorOrCreator}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectItem(show)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-white hover:text-[#FF6B4A] shrink-0 cursor-pointer"
                      >
                        <span>Ver ficha</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
