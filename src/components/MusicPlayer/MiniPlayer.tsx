import React from 'react';
import { Play, Pause, SkipBack, SkipForward, X, Maximize2, Disc3 } from 'lucide-react';
import { useMusicStore } from '../../store/useMusicStore';
import { useUIStore } from '../../store/useUIStore';

export const MiniPlayer: React.FC = () => {
  const {
    playlist,
    currentTrackId,
    isPlaying,
    currentTime,
    duration,
    playbackRate,
    togglePlay,
    nextTrack,
    prevTrack,
    setPlaybackRate,
    closePlayer,
  } = useMusicStore();
  const { openModal } = useUIStore();

  const currentTrack = playlist.find((t) => t.id === currentTrackId);
  if (!currentTrack) return null;

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const cycleSpeed = (e: React.MouseEvent) => {
    e.stopPropagation();
    const speeds = [1, 1.25, 1.5, 2, 0.5];
    const next = speeds[(speeds.indexOf(playbackRate) + 1) % speeds.length];
    setPlaybackRate(next);
  };

  return (
    <div
      onClick={() => openModal('fullMusic')}
      className="relative bg-[#F7F9FA] dark:bg-[#1B1B1D] border-b border-tg-border-light dark:border-tg-border-dark px-3 py-2 cursor-pointer hover:bg-[#EFEFF2] dark:hover:bg-[#242426] transition select-none"
    >
      <div className="flex items-center gap-2.5">
        <div
          style={{ backgroundColor: currentTrack.coverColor }}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0 shadow-sm"
        >
          {currentTrack.artwork ? (
            <img
              src={currentTrack.artwork}
              alt={currentTrack.title}
              className="w-full h-full object-cover rounded-lg"
            />
          ) : (
            <Disc3 className={`w-4 h-4 ${isPlaying ? 'animate-spin' : ''}`} />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="text-[12.5px] font-semibold text-tg-text-primary dark:text-white truncate">
            {currentTrack.title}
          </div>
          <div className="text-[11px] text-tg-text-secondary dark:text-tg-text-dark-secondary truncate">
            {currentTrack.artist}
          </div>
        </div>

        <div
          className="flex items-center gap-0.5 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={prevTrack}
            className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-text-secondary dark:text-tg-text-dark-secondary"
            title="Previous"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={togglePlay}
            className="p-1.5 rounded-full bg-tg-blue text-white hover:bg-tg-blue-dark transition"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
          </button>
          <button
            onClick={nextTrack}
            className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-text-secondary dark:text-tg-text-dark-secondary"
            title="Next"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={cycleSpeed}
            className="px-1.5 py-0.5 text-[10.5px] font-semibold rounded bg-black/5 dark:bg-white/10 text-tg-text-secondary dark:text-tg-text-dark-secondary hover:text-tg-blue"
            title="Playback Speed"
          >
            {playbackRate}x
          </button>
          <button
            onClick={() => openModal('fullMusic')}
            className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-text-secondary dark:text-tg-text-dark-secondary"
            title="Open Full Player"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={closePlayer}
            className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-text-secondary dark:text-tg-text-dark-secondary"
            title="Close Player"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom thin progress bar */}
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-black/10 dark:bg-white/10">
        <div
          className="h-full bg-tg-blue transition-all duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};
