import { useEffect, useMemo, useState } from 'react';
import { CATALOG_ITEMS, GENRE_FILTERS } from './data/catalog';
import { fetchLiveTVPremieres } from './services/archiveApi';
import {
  loadSavedDynamicItems,
  loadWatchProgressMap,
  loadWatchlistIds,
  saveDynamicItem,
  saveWatchProgress,
  saveWatchlistIds,
} from './services/storage';
import type {
  EpisodeItem,
  MediaItem,
  NavSection,
  WatchProgress,
} from './types/media';
import { Navbar } from './components/Navbar';
import { HeroShowcase } from './components/HeroShowcase';
import { MediaRow } from './components/MediaRow';
import { MediaGridView } from './components/MediaGridView';
import { DetailModal } from './components/DetailModal';
import { VideoPlayerModal } from './components/VideoPlayerModal';
import { SearchOverlay } from './components/SearchOverlay';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('inicio');
  const [activeGenre, setActiveGenre] = useState<string>('Todos');
  const [heroIndex, setHeroIndex] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);

  const [watchlistIds, setWatchlistIds] = useState<string[]>(() =>
    loadWatchlistIds()
  );
  const [dynamicItemsMap, setDynamicItemsMap] = useState<Record<string, MediaItem>>(
    () => loadSavedDynamicItems()
  );
  const [progressMap, setProgressMap] = useState<Record<string, WatchProgress>>(
    () => loadWatchProgressMap()
  );

  const [livePremieres, setLivePremieres] = useState<MediaItem[]>([]);
  const [isLoadingPremieres, setIsLoadingPremieres] = useState(false);

  const [detailItem, setDetailItem] = useState<MediaItem | null>(null);
  const [playerState, setPlayerState] = useState<{
    item: MediaItem;
    episode?: EpisodeItem;
    initialTime?: number;
  } | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Track scroll for top bar backdrop
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Fetch live TV premieres when visiting Estrenos or on boot
  useEffect(() => {
    let cancelled = false;
    setIsLoadingPremieres(true);
    fetchLiveTVPremieres().then((items) => {
      if (cancelled) return;
      setLivePremieres(items);
      setIsLoadingPremieres(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Keep dynamic Archive/TVMaze items indexed for watchlist & continue watching
  const registerDynamicItem = (item: MediaItem) => {
    if (item.isLiveArchive || item.id.startsWith('tvmaze-')) {
      saveDynamicItem(item);
      setDynamicItemsMap((prev) => ({ ...prev, [item.id]: item }));
    }
  };

  const allKnownItems = useMemo(() => {
    const merged = new Map<string, MediaItem>();
    for (const item of CATALOG_ITEMS) merged.set(item.id, item);
    for (const item of livePremieres) merged.set(item.id, item);
    for (const item of Object.values(dynamicItemsMap)) merged.set(item.id, item);
    return Array.from(merged.values());
  }, [livePremieres, dynamicItemsMap]);

  const featuredItems = useMemo(
    () => CATALOG_ITEMS.filter((i) => i.isFeatured),
    []
  );

  const continueWatchingItems = useMemo(() => {
    return Object.values(progressMap)
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .map((entry) => allKnownItems.find((i) => i.id === entry.mediaId))
      .filter((item): item is MediaItem => Boolean(item));
  }, [progressMap, allKnownItems]);

  const toggleWatchlist = (item: MediaItem) => {
    registerDynamicItem(item);
    setWatchlistIds((prev) => {
      const exists = prev.includes(item.id);
      const next = exists
        ? prev.filter((id) => id !== item.id)
        : [item.id, ...prev];
      saveWatchlistIds(next);
      return next;
    });
  };

  const handleOpenDetail = (item: MediaItem) => {
    registerDynamicItem(item);
    setDetailItem(item);
  };

  const handlePlayItem = (item: MediaItem, explicitEpisode?: EpisodeItem) => {
    registerDynamicItem(item);
    setDetailItem(null);

    const saved = progressMap[item.id];
    let targetEp = explicitEpisode;
    if (!targetEp && item.episodes && item.episodes.length > 0) {
      targetEp =
        item.episodes.find((ep) => ep.id === saved?.episodeId) ??
        item.episodes[0];
    }

    const resumeSeconds =
      saved && (!targetEp || saved.episodeId === targetEp.id)
        ? saved.currentTime
        : 0;

    setPlayerState({
      item,
      episode: targetEp,
      initialTime: resumeSeconds,
    });
  };

  const handleSaveProgress = (entry: WatchProgress) => {
    saveWatchProgress(entry);
    setProgressMap((prev) => ({
      ...prev,
      [entry.mediaId]: entry,
    }));
  };

  const handleSelectSection = (section: NavSection) => {
    setActiveSection(section);
    setActiveGenre('Todos');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Filtered subsets for Home rows & Grid sections
  const filterByGenre = (list: MediaItem[]) => {
    if (activeGenre === 'Todos') return list;
    return list.filter(
      (item) =>
        item.genre === activeGenre || item.genres.includes(activeGenre)
    );
  };

  const moviesList = useMemo(
    () =>
      filterByGenre(
        CATALOG_ITEMS.filter(
          (i) => i.kind === 'movie' || i.license === 'Estreno Open-Source'
        )
      ),
    [activeGenre]
  );

  const seriesList = useMemo(
    () => filterByGenre(CATALOG_ITEMS.filter((i) => i.kind === 'series')),
    [activeGenre]
  );

  const premieresList = useMemo(
    () =>
      filterByGenre(
        CATALOG_ITEMS.filter(
          (i) =>
            i.kind === 'premiere' || i.license === 'Estreno Open-Source'
        )
      ),
    [activeGenre]
  );

  const watchlistItems = useMemo(
    () =>
      watchlistIds
        .map((id) => allKnownItems.find((i) => i.id === id))
        .filter((item): item is MediaItem => Boolean(item)),
    [watchlistIds, allKnownItems]
  );

  const horrorAndSuspense = useMemo(
    () =>
      filterByGenre(
        CATALOG_ITEMS.filter(
          (i) =>
            i.kind === 'movie' &&
            (i.genre === 'Terror' || i.genre === 'Cine Noir' || i.genre === 'Suspenso')
        )
      ),
    [activeGenre]
  );

  const sciFiAndComedy = useMemo(
    () =>
      filterByGenre(
        CATALOG_ITEMS.filter(
          (i) =>
            i.kind === 'movie' &&
            (i.genre === 'Ciencia Ficción' ||
              i.genre === 'Comedia' ||
              i.genre === 'Animación')
        )
      ),
    [activeGenre]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#07070A] text-[#F4F4F6]">
      <Navbar
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        onOpenSearch={() => setIsSearchOpen(true)}
        isScrolled={isScrolled}
      />

      <main className="flex-1">
        {activeSection === 'inicio' && (
          <>
            <HeroShowcase
              featuredItems={featuredItems}
              activeIndex={heroIndex}
              onSelectIndex={setHeroIndex}
              onPlay={(item) => handlePlayItem(item)}
              onOpenDetail={handleOpenDetail}
              isInWatchlist={(id) => watchlistIds.includes(id)}
              onToggleWatchlist={toggleWatchlist}
            />

            {/* Quick genre filter strip below hero */}
            <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-6 pb-2">
              <div
                className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
                role="tablist"
                aria-label="Explorar por género"
              >
                {GENRE_FILTERS.map((genre) => {
                  const active = activeGenre === genre;
                  return (
                    <button
                      key={genre}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveGenre(genre)}
                      className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                        active
                          ? 'bg-[#FF4D29] text-white border-[#FF4D29]'
                          : 'bg-[#121218] text-[#A1A1AA] border-white/[0.08] hover:text-white hover:border-white/20'
                      }`}
                    >
                      {genre}
                    </button>
                  );
                })}
              </div>
            </div>

            {continueWatchingItems.length > 0 && activeGenre === 'Todos' && (
              <MediaRow
                title="Continuar viendo"
                subtitle="Retoma exactamente donde lo dejaste"
                items={continueWatchingItems}
                onSelectItem={handleOpenDetail}
                onPlayItem={(item) => handlePlayItem(item)}
                progressMap={progressMap}
              />
            )}

            <MediaRow
              title="Estrenos Open-Cinema y Cartelera"
              subtitle="Cortometrajes abiertos listos para reproducir y tráilers oficiales de temporada"
              items={premieresList}
              onSelectItem={handleOpenDetail}
              onPlayItem={(item) => handlePlayItem(item)}
              progressMap={progressMap}
              aspect="landscape"
            />

            <MediaRow
              title="Series Clásicas Completas"
              subtitle="Temporadas y episodios de dominio público sin registro"
              items={seriesList}
              onSelectItem={handleOpenDetail}
              onPlayItem={(item) => handlePlayItem(item)}
              progressMap={progressMap}
            />

            <MediaRow
              title="Terror Gótico, Noir y Suspenso"
              subtitle="Grandes joyas restauradas del cine de culto y misterio"
              items={horrorAndSuspense}
              onSelectItem={handleOpenDetail}
              onPlayItem={(item) => handlePlayItem(item)}
              progressMap={progressMap}
            />

            <MediaRow
              title="Ciencia Ficción, Comedia y Animación"
              subtitle="Cine mudo, clásicos de estudio y animación libre en HD"
              items={sciFiAndComedy}
              onSelectItem={handleOpenDetail}
              onPlayItem={(item) => handlePlayItem(item)}
              progressMap={progressMap}
            />
          </>
        )}

        {activeSection === 'peliculas' && (
          <MediaGridView
            heading="Películas Gratis y Dominio Público"
            description="Largometrajes clásicos, cine noir, terror de culto y obras bajo licencias abiertas listas para reproducir."
            items={moviesList}
            genres={GENRE_FILTERS}
            activeGenre={activeGenre}
            onSelectGenre={setActiveGenre}
            onSelectItem={handleOpenDetail}
            onPlayItem={(item) => handlePlayItem(item)}
            progressMap={progressMap}
            onOpenSearch={() => setIsSearchOpen(true)}
          />
        )}

        {activeSection === 'series' && (
          <MediaGridView
            heading="Series de Dominio Público"
            description="Seriales de ciencia ficción, misterio, antologías y comedia clásica con selector directo de episodios."
            items={seriesList}
            genres={['Todos', 'Ciencia Ficción', 'Misterio', 'Comedia', 'Animación']}
            activeGenre={activeGenre}
            onSelectGenre={setActiveGenre}
            onSelectItem={handleOpenDetail}
            onPlayItem={(item) => handlePlayItem(item)}
            progressMap={progressMap}
            onOpenSearch={() => setIsSearchOpen(true)}
          />
        )}

        {activeSection === 'estrenos' && (
          <MediaGridView
            heading="Estrenos Open-Cinema y Cartelera"
            description="Reproduce al instante estrenos independientes de código abierto y consulta los tráilers y emisiones recientes de cartelera."
            items={premieresList}
            genres={['Todos', 'Fantasía', 'Acción', 'Comedia', 'Terror', 'Ciencia Ficción']}
            activeGenre={activeGenre}
            onSelectGenre={setActiveGenre}
            onSelectItem={handleOpenDetail}
            onPlayItem={(item) => handlePlayItem(item)}
            progressMap={progressMap}
            livePremieres={livePremieres}
            isLoadingPremieres={isLoadingPremieres}
          />
        )}

        {activeSection === 'milista' && (
          <MediaGridView
            heading="Mi Lista"
            description="Tus películas, series y estrenos guardados para ver cuando quieras."
            items={watchlistItems}
            onSelectItem={handleOpenDetail}
            onPlayItem={(item) => handlePlayItem(item)}
            progressMap={progressMap}
            emptyTitle="Tu lista está vacía"
            emptySubtitle="Pulsa el botón Mi Lista en cualquier película, serie o estreno para guardarlo aquí."
            onOpenSearch={() => setIsSearchOpen(true)}
          />
        )}
      </main>

      <footer className="mt-12 border-t border-white/[0.08] bg-[#050508]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A1A1AA]">
          <div>
            <p className="font-display text-base font-bold text-white">LibreTV</p>
            <p className="mt-1 max-w-xl">
              Reproducción gratuita de obras en dominio público y licencias Creative Commons vía Internet Archive y Blender Studio, junto a tráilers oficiales y guía de estrenos.
            </p>
          </div>
          <div className="flex items-center gap-5 shrink-0">
            <button
              type="button"
              onClick={() => handleSelectSection('peliculas')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Películas
            </button>
            <button
              type="button"
              onClick={() => handleSelectSection('series')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Series
            </button>
            <button
              type="button"
              onClick={() => handleSelectSection('estrenos')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Estrenos
            </button>
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Buscar en Archive.org
            </button>
          </div>
        </div>
      </footer>

      <DetailModal
        item={detailItem}
        onClose={() => setDetailItem(null)}
        onPlay={handlePlayItem}
        isInWatchlist={detailItem ? watchlistIds.includes(detailItem.id) : false}
        onToggleWatchlist={toggleWatchlist}
      />

      <VideoPlayerModal
        item={playerState?.item ?? null}
        episode={playerState?.episode}
        initialTime={playerState?.initialTime}
        onClose={() => setPlayerState(null)}
        onSelectEpisode={(ep) =>
          playerState &&
          setPlayerState({
            item: playerState.item,
            episode: ep,
            initialTime: 0,
          })
        }
        onSaveProgress={handleSaveProgress}
      />

      <SearchOverlay
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        localCatalog={CATALOG_ITEMS}
        onSelectItem={handleOpenDetail}
        onPlayItem={(item) => handlePlayItem(item)}
      />
    </div>
  );
}
