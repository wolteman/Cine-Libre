import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  Loader2,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { EpisodeItem, MediaItem, WatchProgress } from '../types/media';
import {
  getArchiveEmbedUrl,
  resolveArchiveStreamUrl,
} from '../services/archiveApi';

interface VideoPlayerModalProps {
  item: MediaItem | null;
  episode?: EpisodeItem;
  initialTime?: number;
  onClose: () => void;
  onSelectEpisode: (episode: EpisodeItem) => void;
  onSaveProgress: (progress: WatchProgress) => void;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function VideoPlayerModal({
  item,
  episode,
  initialTime = 0,
  onClose,
  onSelectEpisode,
  onSaveProgress,
}: VideoPlayerModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [streamUrl, setStreamUrl] = useState<string | null>(null);
  const [isResolving, setIsResolving] = useState(false);
  const [useArchiveEmbed, setUseArchiveEmbed] = useState(false);
  const [streamError, setStreamError] = useState<string | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);

  const activeArchiveId = episode?.archiveId || item?.archiveId;
  const directUrl = episode?.directVideoUrl || item?.directVideoUrl;
  const isTrailer =
    item?.license === 'Cartelera / Tráiler Oficial' && Boolean(item?.trailerYoutubeId);

  // Close on Escape
  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  // Resolve playable stream when item or episode changes
  useEffect(() => {
    if (!item) return;

    let cancelled = false;
    setStreamError(null);
    setUseArchiveEmbed(false);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);

    if (isTrailer) {
      setStreamUrl(null);
      setIsResolving(false);
      return;
    }

    if (directUrl) {
      setStreamUrl(directUrl);
      setIsResolving(false);
      return;
    }

    if (activeArchiveId) {
      setIsResolving(true);
      setStreamUrl(null);
      resolveArchiveStreamUrl(activeArchiveId).then((resolved) => {
        if (cancelled) return;
        setIsResolving(false);
        if (resolved) {
          setStreamUrl(resolved);
        } else {
          // Automatically fall back to official Internet Archive embed player
          setUseArchiveEmbed(true);
        }
      });
    } else {
      setStreamError('No se encontró una fuente de video reproducible para este título.');
    }

    return () => {
      cancelled = true;
    };
  }, [item, episode, activeArchiveId, directUrl, isTrailer]);

  // Restore saved progress once metadata loads
  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;
    setDuration(video.duration || 0);
    if (initialTime > 5 && initialTime < (video.duration || 0) - 10) {
      video.currentTime = initialTime;
      setCurrentTime(initialTime);
    }
    video
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !item) return;
    setCurrentTime(video.currentTime);
    if (video.duration > 0 && Math.floor(video.currentTime) % 5 === 0) {
      onSaveProgress({
        mediaId: item.id,
        episodeId: episode?.id,
        currentTime: video.currentTime,
        duration: video.duration,
        updatedAt: Date.now(),
      });
    }
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const seekBy = (delta: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = Math.max(
      0,
      Math.min(video.duration || 0, video.currentTime + delta)
    );
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video) return;
    const target = Number(e.target.value);
    video.currentTime = target;
    setCurrentTime(target);
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  const cycleSpeed = () => {
    const video = videoRef.current;
    if (!video) return;
    const speeds = [1, 1.25, 1.5, 0.75];
    const next = speeds[(speeds.indexOf(playbackRate) + 1) % speeds.length];
    video.playbackRate = next;
    setPlaybackRate(next);
  };

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      el.requestFullscreen?.().catch(() => {});
    }
  };

  if (!item) return null;

  const displayTitle = episode
    ? `${item.title} · Ep. ${episode.number}: ${episode.title}`
    : item.title;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Reproductor: ${displayTitle}`}
      className="fixed inset-0 z-50 bg-black/95 flex flex-col"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 px-4 sm:px-8 py-4 border-b border-white/[0.08] bg-[#07070A]">
        <div className="min-w-0">
          <p className="text-xs text-[#FF6B4A] font-medium truncate">
            {item.license} · {item.year}
          </p>
          <h2 className="font-display text-base sm:text-lg font-bold text-white truncate">
            {displayTitle}
          </h2>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {activeArchiveId && !isTrailer && (
            <button
              type="button"
              onClick={() => {
                setStreamError(null);
                setUseArchiveEmbed((prev) => !prev);
              }}
              className="px-3 py-1.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.1] text-xs font-medium text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              {useArchiveEmbed ? 'Cambiar a MP4 directo' : 'Usar reproductor Archive'}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar reproductor"
            className="w-10 h-10 rounded-full bg-white/[0.1] hover:bg-white/[0.2] text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Viewport */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        <div
          ref={containerRef}
          className="relative flex-1 bg-black flex flex-col items-center justify-center min-h-[300px]"
        >
          {isTrailer && item.trailerYoutubeId ? (
            <iframe
              title={`Tráiler de ${item.title}`}
              src={`https://www.youtube-nocookie.com/embed/${item.trailerYoutubeId}?autoplay=1`}
              allow="autoplay; encrypted-media; fullscreen"
              allowFullScreen
              className="w-full h-full border-0"
            />
          ) : isResolving ? (
            <div className="flex flex-col items-center gap-3 text-[#A1A1AA]">
              <Loader2 className="w-8 h-8 animate-spin text-[#FF4D29]" />
              <p className="text-sm">Conectando con fuente de dominio público...</p>
            </div>
          ) : useArchiveEmbed && activeArchiveId ? (
            <iframe
              title={displayTitle}
              src={getArchiveEmbedUrl(activeArchiveId)}
              allow="autoplay; fullscreen"
              allowFullScreen
              className="w-full h-full border-0"
            />
          ) : streamError ? (
            <div className="max-w-md text-center px-6">
              <AlertCircle className="w-10 h-10 text-[#FF4D29] mx-auto mb-3" />
              <p className="text-sm text-white font-medium">{streamError}</p>
              {activeArchiveId && (
                <div className="mt-4 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setStreamError(null);
                      setUseArchiveEmbed(true);
                    }}
                    className="px-4 py-2 rounded-lg bg-[#FF4D29] text-white text-sm font-semibold cursor-pointer"
                  >
                    Abrir en reproductor Archive
                  </button>
                  <a
                    href={`https://archive.org/details/${encodeURIComponent(activeArchiveId)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/10 text-white text-sm"
                  >
                    <span>Ver en Archive.org</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          ) : streamUrl ? (
            <>
              <video
                ref={videoRef}
                src={streamUrl}
                playsInline
                onClick={togglePlay}
                onLoadedMetadata={handleLoadedMetadata}
                onTimeUpdate={handleTimeUpdate}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onError={() => {
                  if (activeArchiveId && !useArchiveEmbed) {
                    setUseArchiveEmbed(true);
                  } else {
                    setStreamError(
                      'El flujo directo de video no pudo cargarse en este navegador.'
                    );
                  }
                }}
                className="w-full h-full max-h-full object-contain cursor-pointer"
              />

              {/* Custom Bottom Controls */}
              <div className="w-full bg-gradient-to-t from-black via-black/85 to-transparent px-4 sm:px-6 pt-8 pb-4 absolute bottom-0 inset-x-0">
                <input
                  type="range"
                  min={0}
                  max={duration || 100}
                  value={currentTime}
                  onChange={handleSeek}
                  aria-label="Posición de reproducción"
                  className="w-full accent-[#FF4D29] cursor-pointer h-1.5"
                />

                <div className="mt-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2 sm:gap-4">
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
                      className="w-9 h-9 rounded-full bg-[#FF4D29] hover:bg-[#E63E1C] text-white flex items-center justify-center cursor-pointer"
                    >
                      {isPlaying ? (
                        <Pause className="w-4 h-4 fill-current" />
                      ) : (
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => seekBy(-10)}
                      aria-label="Retroceder 10 segundos"
                      className="p-2 text-white/80 hover:text-white cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => seekBy(10)}
                      aria-label="Adelantar 10 segundos"
                      className="p-2 text-white/80 hover:text-white cursor-pointer"
                    >
                      <RotateCw className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={toggleMute}
                      aria-label={isMuted ? 'Activar sonido' : 'Silenciar'}
                      className="p-2 text-white/80 hover:text-white cursor-pointer"
                    >
                      {isMuted ? (
                        <VolumeX className="w-4 h-4" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                    </button>

                    <span className="text-xs font-mono tabular-nums text-[#D4D4D8]">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={cycleSpeed}
                      className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-xs font-mono tabular-nums text-white cursor-pointer"
                    >
                      {playbackRate}x
                    </button>
                    <button
                      type="button"
                      onClick={toggleFullscreen}
                      aria-label="Pantalla completa"
                      className="p-2 text-white/80 hover:text-white cursor-pointer"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : null}
        </div>

        {/* Series Episode Side Panel */}
        {item.episodes && item.episodes.length > 0 && (
          <aside className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-white/[0.08] bg-[#0B0B10] p-4 overflow-y-auto shrink-0">
            <h3 className="font-display text-sm font-bold text-white mb-3">
              Episodios ({item.episodes.length})
            </h3>
            <div className="space-y-2">
              {item.episodes.map((ep) => {
                const isCurrent = ep.id === episode?.id;
                return (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => onSelectEpisode(ep)}
                    className={`w-full p-3 rounded-xl text-left border transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-[#FF4D29]/15 border-[#FF4D29]/60 text-white'
                        : 'bg-[#121218] border-white/[0.06] text-[#D4D4D8] hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums text-[#A1A1AA]">
                      <span>Episodio {ep.number}</span>
                      <span>{ep.duration}</span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-white truncate">
                      {ep.title}
                    </p>
                  </button>
                );
              })}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
