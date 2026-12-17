import { useEffect, useMemo, useRef, useState } from 'react';
import { Globe, Loader2, Search, X } from 'lucide-react';
import type { MediaItem } from '../types/media';
import { searchArchivePublicDomain } from '../services/archiveApi';
import { MediaPoster } from './MediaPoster';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  localCatalog: MediaItem[];
  onSelectItem: (item: MediaItem) => void;
  onPlayItem: (item: MediaItem) => void;
}

export function SearchOverlay({
  isOpen,
  onClose,
  localCatalog,
  onSelectItem,
  onPlayItem,
}: SearchOverlayProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [archiveResults, setArchiveResults] = useState<MediaItem[]>([]);
  const [isSearchingArchive, setIsSearchingArchive] = useState(false);
  const [hasSearchedArchive, setHasSearchedArchive] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setTimeout(() => inputRef.current?.focus(), 60);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const localMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return localCatalog.slice(0, 12);
    return localCatalog.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.originalTitle && item.originalTitle.toLowerCase().includes(q)) ||
        item.genre.toLowerCase().includes(q) ||
        item.directorOrCreator.toLowerCase().includes(q) ||
        String(item.year).includes(q)
    );
  }, [query, localCatalog]);

  const handleArchiveSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setIsSearchingArchive(true);
    setHasSearchedArchive(true);
    const results = await searchArchivePublicDomain(query, 'all');
    setArchiveResults(results);
    setIsSearchingArchive(false);
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Buscar películas y series"
      className="fixed inset-0 z-50 bg-[#07070A]/96 backdrop-blur-md overflow-y-auto"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-6">
        {/* Search Input Header */}
        <form onSubmit={handleArchiveSearch} className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search
              className="w-5 h-5 text-[#A1A1AA] absolute left-4 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar películas, series, directores o año (ej. Chaplin, Horror, 1954)..."
              className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-[#14141B] border border-white/[0.12] focus:border-[#FF4D29] text-white placeholder-[#71717A] text-sm sm:text-base outline-none transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={isSearchingArchive}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-3.5 rounded-xl bg-[#FF4D29] hover:bg-[#E63E1C] disabled:opacity-60 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isSearchingArchive ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Globe className="w-4 h-4" />
            )}
            <span className="hidden sm:inline">Buscar en Archive.org</span>
            <span className="sm:hidden">Archivo</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar búsqueda"
            className="w-12 h-12 rounded-xl bg-[#14141B] hover:bg-white/[0.12] border border-white/[0.1] text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </form>

        {/* Local curated results */}
        <section className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-white">
              {query.trim()
                ? `Resultados en catálogo destacado (${localMatches.length})`
                : 'Recomendaciones instantáneas'}
            </h2>
          </div>

          {localMatches.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
              {localMatches.map((item) => (
                <article key={item.id} className="group">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onPlayItem(item);
                    }}
                    className="w-full text-left cursor-pointer rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D29]"
                  >
                    <MediaPoster item={item} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectItem(item);
                    }}
                    className="mt-2 w-full text-left cursor-pointer"
                  >
                    <p className="text-sm font-semibold text-white group-hover:text-[#FF6B4A] truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#A1A1AA] font-mono tabular-nums truncate">
                      {item.year} · {item.genre}
                    </p>
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#A1A1AA]">
              No hay coincidencias directas en el catálogo destacado. Pulsa{' '}
              <span className="text-white font-medium">Buscar en Archive.org</span> para consultar miles de películas de dominio público en línea.
            </p>
          )}
        </section>

        {/* Live Internet Archive results */}
        {hasSearchedArchive && (
          <section className="mt-10 pt-8 border-t border-white/[0.08]">
            <h2 className="font-display text-lg font-bold text-white mb-4">
              Catálogo en vivo de Internet Archive (Dominio Público)
            </h2>

            {isSearchingArchive ? (
              <div className="py-12 flex items-center justify-center gap-3 text-[#A1A1AA]">
                <Loader2 className="w-5 h-5 animate-spin text-[#FF4D29]" />
                <span className="text-sm">Consultando archivos públicos...</span>
              </div>
            ) : archiveResults.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
                {archiveResults.map((item) => (
                  <article key={item.id} className="group">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onPlayItem(item);
                      }}
                      className="w-full text-left cursor-pointer rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D29]"
                    >
                      <MediaPoster item={item} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectItem(item);
                      }}
                      className="mt-2 w-full text-left cursor-pointer"
                    >
                      <p className="text-sm font-semibold text-white group-hover:text-[#FF6B4A] truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#A1A1AA] font-mono tabular-nums truncate">
                        {item.year} · Dominio Público
                      </p>
                    </button>
                  </article>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#A1A1AA]">
                No se encontraron títulos para esa búsqueda en Internet Archive. Intenta palabras clave en inglés o nombres de directores clásicos.
              </p>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
