import { useEffect } from 'react';
import { Bookmark, Check, ExternalLink, Play, X } from 'lucide-react';
import type { EpisodeItem, MediaItem } from '../types/media';
import { MediaPoster } from './MediaPoster';

interface DetailModalProps {
  item: MediaItem | null;
  onClose: () => void;
  onPlay: (item: MediaItem, episode?: EpisodeItem) => void;
  isInWatchlist: boolean;
  onToggleWatchlist: (item: MediaItem) => void;
}

export function DetailModal({
  item,
  onClose,
  onPlay,
  isInWatchlist,
  onToggleWatchlist,
}: DetailModalProps) {
  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const isCommercialTrailer = item.license === 'Cartelera / Tráiler Oficial';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl rounded-2xl bg-[#111117] border border-white/[0.12] overflow-hidden shadow-2xl my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar detalles"
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/70 hover:bg-black text-white border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Top header split */}
        <div className="p-6 sm:p-8 flex flex-col sm:flex-row gap-6 sm:gap-8">
          <div className="w-40 sm:w-52 shrink-0 mx-auto sm:mx-0">
            <MediaPoster item={item} showPlayHover={false} />
          </div>

          <div className="flex-1 min-w-0 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-[#FF6B4A]">
                {item.license} · {item.genres.join(' · ')}
              </p>

              <h2
                id="detail-title"
                className="mt-2 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white text-balance"
              >
                {item.title}
              </h2>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#A1A1AA] font-mono tabular-nums">
                <span>{item.year}</span>
                <span aria-hidden="true">·</span>
                <span>{item.duration}</span>
                <span aria-hidden="true">·</span>
                <span>{item.rating}</span>
                <span aria-hidden="true">·</span>
                <span className="font-sans">{item.language}</span>
              </div>

              <p className="mt-4 text-sm sm:text-base text-[#D4D4D8] leading-relaxed">
                {item.synopsis}
              </p>

              <div className="mt-4 space-y-1 text-xs sm:text-sm text-[#A1A1AA]">
                <p>
                  <span className="text-white/70 font-medium">Dirección / Cadena: </span>
                  {item.directorOrCreator}
                </p>
                {item.cast && item.cast.length > 0 && (
                  <p>
                    <span className="text-white/70 font-medium">Reparto: </span>
                    {item.cast.join(', ')}
                  </p>
                )}
                {item.whereToWatch && (
                  <p>
                    <span className="text-white/70 font-medium">Disponibilidad: </span>
                    {item.whereToWatch}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {(!isCommercialTrailer || item.trailerYoutubeId) && (
                <button
                  type="button"
                  onClick={() => onPlay(item, item.episodes?.[0])}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#FF4D29] hover:bg-[#E63E1C] text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span>
                    {isCommercialTrailer
                      ? 'Ver tráiler oficial'
                      : item.episodes && item.episodes.length > 0
                        ? 'Ver Episodio 1'
                        : 'Reproducir ahora'}
                  </span>
                </button>
              )}

              {isCommercialTrailer && item.whereToWatch?.includes('http') && (
                <a
                  href={item.whereToWatch.split('·').pop()?.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/[0.1] hover:bg-white/[0.18] text-white text-sm font-medium transition-colors"
                >
                  <span>Sitio oficial</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              )}

              <button
                type="button"
                onClick={() => onToggleWatchlist(item)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.1] text-white text-sm font-medium transition-colors cursor-pointer"
              >
                {isInWatchlist ? (
                  <Check className="w-4 h-4 text-[#FF4D29]" aria-hidden="true" />
                ) : (
                  <Bookmark className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{isInWatchlist ? 'En Mi Lista' : 'Guardar en Mi Lista'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Episodes list for Series */}
        {item.episodes && item.episodes.length > 0 && (
          <div className="px-6 sm:px-8 pb-8 pt-4 border-t border-white/[0.08] bg-[#0B0B10]">
            <h3 className="font-display text-lg font-bold text-white mb-4">
              Episodios disponibles ({item.episodes.length})
            </h3>
            <div className="divide-y divide-white/[0.06] max-h-72 overflow-y-auto pr-1">
              {item.episodes.map((ep) => (
                <button
                  key={ep.id}
                  type="button"
                  onClick={() => onPlay(item, ep)}
                  className="w-full py-3.5 px-3 rounded-lg hover:bg-white/[0.05] flex items-center justify-between gap-4 text-left transition-colors group cursor-pointer"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <span className="font-mono tabular-nums text-sm text-[#A1A1AA] pt-0.5 shrink-0">
                      {String(ep.number).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white group-hover:text-[#FF6B4A] transition-colors truncate">
                        {ep.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#A1A1AA] line-clamp-2">
                        {ep.synopsis}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-mono tabular-nums text-[#A1A1AA]">
                      {ep.duration}
                    </span>
                    <div className="w-8 h-8 rounded-full bg-white/[0.08] group-hover:bg-[#FF4D29] text-white flex items-center justify-center transition-colors">
                      <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
