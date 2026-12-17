import { useState } from 'react';
import { Film, Play, Tv } from 'lucide-react';
import type { MediaItem } from '../types/media';
import { getArchiveThumbnail } from '../services/archiveApi';

interface MediaPosterProps {
  item: MediaItem;
  aspect?: 'poster' | 'landscape';
  showPlayHover?: boolean;
  progressRatio?: number;
}

export function MediaPoster({
  item,
  aspect = 'poster',
  showPlayHover = true,
  progressRatio,
}: MediaPosterProps) {
  const resolvedSrc =
    item.posterUrl ||
    (item.archiveId ? getArchiveThumbnail(item.archiveId) : undefined);

  const [imgFailed, setImgFailed] = useState(false);

  const aspectClass = aspect === 'landscape' ? 'aspect-video' : 'aspect-[3/4]';

  return (
    <div
      className={`relative w-full ${aspectClass} rounded-xl overflow-hidden bg-[#121218] border border-white/[0.08] group-hover:border-white/25 transition-colors`}
    >
      {resolvedSrc && !imgFailed ? (
        <img
          src={resolvedSrc}
          alt={item.title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <div
          className="w-full h-full p-4 flex flex-col justify-between relative overflow-hidden"
          style={{
            background: `radial-gradient(circle at 22% 18%, ${item.accentHue}38 0%, #14141C 62%, #09090D 100%)`,
          }}
        >
          {/* Subtle architectural frame lines */}
          <div
            aria-hidden="true"
            className="absolute inset-3 border border-white/[0.08] rounded-lg pointer-events-none"
          />
          <div className="relative flex items-center justify-between text-[11px] font-mono tabular-nums text-white/60">
            <span>{item.year}</span>
            {item.kind === 'series' ? (
              <Tv className="w-3.5 h-3.5 text-white/50" aria-hidden="true" />
            ) : (
              <Film className="w-3.5 h-3.5 text-white/50" aria-hidden="true" />
            )}
          </div>
          <div className="relative my-auto py-2">
            <p className="font-display text-base sm:text-lg font-bold leading-snug text-white line-clamp-3 text-balance">
              {item.title}
            </p>
            <p className="mt-1.5 text-xs text-white/60 line-clamp-1">
              {item.directorOrCreator}
            </p>
          </div>
          <div className="relative text-[11px] text-white/50 truncate">
            {item.genre} · {item.license}
          </div>
        </div>
      )}

      {/* Subtle bottom contrast scrim when image loads */}
      {resolvedSrc && !imgFailed && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent opacity-80 group-hover:opacity-90 transition-opacity"
        />
      )}

      {/* Hover play affordance */}
      {showPlayHover && (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150 bg-black/30"
        >
          <div className="w-12 h-12 rounded-full bg-[#FF4D29] text-white flex items-center justify-center shadow-lg">
            <Play className="w-5 h-5 fill-current ml-0.5" />
          </div>
        </div>
      )}

      {/* Watch progress bar if user started watching */}
      {typeof progressRatio === 'number' && progressRatio > 0.02 && (
        <div className="absolute bottom-0 inset-x-0 h-1 bg-white/20">
          <div
            className="h-full bg-[#FF4D29]"
            style={{ width: `${Math.min(100, Math.round(progressRatio * 100))}%` }}
          />
        </div>
      )}
    </div>
  );
}
