import { Bookmark, Check, Info, Play } from 'lucide-react';
import type { MediaItem } from '../types/media';

interface HeroShowcaseProps {
  featuredItems: MediaItem[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  onPlay: (item: MediaItem) => void;
  onOpenDetail: (item: MediaItem) => void;
  isInWatchlist: (id: string) => boolean;
  onToggleWatchlist: (item: MediaItem) => void;
}

export function HeroShowcase({
  featuredItems,
  activeIndex,
  onSelectIndex,
  onPlay,
  onOpenDetail,
  isInWatchlist,
  onToggleWatchlist,
}: HeroShowcaseProps) {
  const item = featuredItems[activeIndex] ?? featuredItems[0];
  if (!item) return null;

  const saved = isInWatchlist(item.id);
  const backdrop = item.backdropUrl || item.posterUrl;

  return (
    <section className="relative w-full min-h-[560px] lg:min-h-[640px] flex items-end overflow-hidden bg-[#07070A]">
      {/* Backdrop photography with contrast scrim */}
      {backdrop ? (
        <img
          src={backdrop}
          alt={item.title}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-75 transition-opacity duration-500"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background: `radial-gradient(circle at 70% 35%, ${item.accentHue}45 0%, #07070A 72%)`,
          }}
        />
      )}

      {/* Measured contrast scrims */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#07070A] via-[#07070A]/80 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#07070A] via-[#07070A]/30 to-[#07070A]/60"
      />

      {/* Content */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 pt-28 pb-12 lg:pb-16 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="max-w-2xl">
          {/* Quiet unboxed kicker metadata */}
          <p className="text-xs sm:text-sm font-medium text-[#FF6B4A] tracking-wide mb-3">
            {item.license} · {item.genre}
          </p>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.08] text-balance">
            {item.title}
          </h1>

          {/* Unboxed metadata row with tabular numerals */}
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#D4D4D8] font-mono tabular-nums">
            <span>{item.year}</span>
            <span aria-hidden="true">·</span>
            <span>{item.duration}</span>
            <span aria-hidden="true">·</span>
            <span>{item.rating}</span>
            <span aria-hidden="true">·</span>
            <span className="font-sans text-[#A1A1AA]">{item.directorOrCreator}</span>
          </div>

          <p className="mt-4 text-base text-[#D4D4D8] leading-relaxed max-w-xl line-clamp-3">
            {item.synopsis}
          </p>

          {/* Actions */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onPlay(item)}
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-lg bg-[#FF4D29] hover:bg-[#E63E1C] text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>
                {item.license === 'Cartelera / Tráiler Oficial'
                  ? 'Ver tráiler'
                  : 'Reproducir gratis'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onOpenDetail(item)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white/[0.1] hover:bg-white/[0.18] border border-white/[0.14] text-white font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D29]"
            >
              <Info className="w-4 h-4" aria-hidden="true" />
              <span>Más información</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleWatchlist(item)}
              aria-label={saved ? 'Quitar de Mi Lista' : 'Guardar en Mi Lista'}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.1] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D29]"
            >
              {saved ? (
                <Check className="w-4 h-4 text-[#FF4D29]" aria-hidden="true" />
              ) : (
                <Bookmark className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{saved ? 'En Mi Lista' : 'Mi Lista'}</span>
            </button>
          </div>
        </div>

        {/* Featured switcher */}
        {featuredItems.length > 1 && (
          <div className="flex items-center gap-2 shrink-0" role="tablist" aria-label="Destacados">
            {featuredItems.map((feat, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={feat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectIndex(idx)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    active
                      ? 'bg-white text-[#07070A] border-white'
                      : 'bg-black/45 text-[#D4D4D8] border-white/15 hover:border-white/40 hover:text-white'
                  }`}
                >
                  {feat.title.split('(')[0].trim()}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
