import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { MediaItem, WatchProgress } from '../types/media';
import { MediaPoster } from './MediaPoster';

interface MediaRowProps {
  title: string;
  subtitle?: string;
  items: MediaItem[];
  onSelectItem: (item: MediaItem) => void;
  onPlayItem: (item: MediaItem) => void;
  progressMap?: Record<string, WatchProgress>;
  aspect?: 'poster' | 'landscape';
}

export function MediaRow({
  title,
  subtitle,
  items,
  onSelectItem,
  onPlayItem,
  progressMap,
  aspect = 'poster',
}: MediaRowProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  if (items.length === 0) return null;

  const scrollByAmount = (direction: 'left' | 'right') => {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = Math.max(320, el.clientWidth * 0.78);
    el.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  return (
    <section className="py-5">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <div className="flex items-end justify-between gap-4 mb-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-sm text-[#A1A1AA]">{subtitle}</p>
            )}
          </div>

          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollByAmount('left')}
              aria-label={`Desplazar ${title} a la izquierda`}
              className="w-9 h-9 rounded-lg bg-[#121218] hover:bg-white/[0.12] border border-white/[0.08] flex items-center justify-center text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount('right')}
              aria-label={`Desplazar ${title} a la derecha`}
              className="w-9 h-9 rounded-lg bg-[#121218] hover:bg-white/[0.12] border border-white/[0.08] flex items-center justify-center text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          ref={scrollerRef}
          className="flex gap-4 overflow-x-auto no-scrollbar pb-2 scroll-smooth"
        >
          {items.map((item) => {
            const prog = progressMap?.[item.id];
            const ratio =
              prog && prog.duration > 0 ? prog.currentTime / prog.duration : undefined;
            const cardWidth =
              aspect === 'landscape'
                ? 'w-[270px] sm:w-[310px]'
                : 'w-[168px] sm:w-[200px]';

            return (
              <article
                key={item.id}
                className={`${cardWidth} shrink-0 group`}
              >
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => onPlayItem(item)}
                    className="w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D29] rounded-xl"
                    aria-label={`Reproducir ${item.title}`}
                  >
                    <MediaPoster
                      item={item}
                      aspect={aspect}
                      progressRatio={ratio}
                    />
                  </button>
                </div>

                <div className="mt-2.5 flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectItem(item)}
                    className="text-left min-w-0 flex-1 cursor-pointer focus-visible:outline-none focus-visible:underline"
                  >
                    <h3 className="text-sm font-semibold text-white group-hover:text-[#FF6B4A] transition-colors truncate">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#A1A1AA] truncate font-mono tabular-nums">
                      {item.year} <span className="font-sans">· {item.genre}</span>
                    </p>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
