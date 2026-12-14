import React, { useMemo, useRef } from 'react';
import {
  X,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Repeat,
  Repeat1,
  Shuffle,
  Upload,
  Download,
  Share2,
  Trash2,
  Disc3,
  Music,
} from 'lucide-react';
import { useMusicStore } from '../../store/useMusicStore';
import { useUIStore } from '../../store/useUIStore';
import { useChatStore } from '../../store/useChatStore';
import { useAuthStore } from '../../store/useAuthStore';
import { formatDuration, pickAvatarColor } from '../../utils/formatters';
import { generateWaveform } from '../../utils/audioSynth';
import { WaveformVisualizer } from './WaveformVisualizer';
import { Track } from '../../types';

export const FullMusicPlayer: React.FC = () => {
  const { activeModal, openModal } = useUIStore();
  const {
    playlist,
    currentTrackId,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    playbackRate,
    repeatMode,
    shuffle,
    playTrack,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
    setVolume,
    toggleMute,
    setPlaybackRate,
    cycleRepeat,
    toggleShuffle,
    addTrack,
    removeTrack,
  } = useMusicStore();

  const { activeChatId, sendMessage } = useChatStore();
  const { currentUser, isDemoMode } = useAuthStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentTrack = playlist.find((t) => t.id === currentTrackId) || playlist[0];

  const waveformBars = useMemo(() => {
    const seed = currentTrack ? currentTrack.title.length * 7 : 5;
    return generateWaveform(48, seed);
  }, [currentTrack?.id]);

  if (activeModal !== 'fullMusic') return null;

  const progressRatio = duration > 0 ? currentTime / duration : 0;

  const handleUploadAudio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const cleanName = file.name.replace(/\.[^/.]+$/, '');
    const parts = cleanName.split(' - ');
    const artist = parts.length > 1 ? parts[0].trim() : 'Uploaded Audio';
    const title = parts.length > 1 ? parts.slice(1).join(' - ').trim() : cleanName;

    const tempAudio = new Audio(url);
    tempAudio.addEventListener('loadedmetadata', () => {
      const newTrack: Track = {
        id: `track-${Date.now()}`,
        title,
        artist,
        duration: Number.isFinite(tempAudio.duration) ? Math.round(tempAudio.duration) : 0,
        url,
        coverColor: pickAvatarColor(title),
        addedAt: new Date().toISOString(),
      };
      addTrack(newTrack, true);
    });
    e.target.value = '';
  };

  const handleDownload = () => {
    if (!currentTrack) return;
    const a = document.createElement('a');
    a.href = currentTrack.url;
    a.download = `${currentTrack.artist} - ${currentTrack.title}.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleShareToChat = () => {
    if (!currentTrack || !activeChatId || !currentUser) return;
    sendMessage({
      chatId: activeChatId,
      senderId: currentUser.id,
      type: 'audio',
      text: `${currentTrack.artist} — ${currentTrack.title}`,
      attachment: {
        id: `att-${Date.now()}`,
        name: `${currentTrack.title}.mp3`,
        size: 1024 * 512,
        mimeType: 'audio/mpeg',
        url: currentTrack.url,
        duration: currentTrack.duration,
        title: currentTrack.title,
        artist: currentTrack.artist,
        artwork: currentTrack.artwork,
        waveform: waveformBars,
      },
      isDemo: isDemoMode,
    });
    openModal(null);
  };

  const speeds = [0.5, 1, 1.25, 1.5, 2];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 md:p-6">
      <div className="w-full max-w-3xl bg-white dark:bg-tg-bg-dark rounded-2xl shadow-tg-modal border border-tg-border-light dark:border-tg-border-dark overflow-hidden flex flex-col md:flex-row max-h-[88vh] animate-tg-pop">
        {/* Left: Now Playing */}
        <div className="flex-1 p-6 flex flex-col justify-between bg-[#FAFAFB] dark:bg-[#19191B] border-b md:border-b-0 md:border-r border-tg-border-light dark:border-tg-border-dark">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-tg-blue font-semibold text-[14px]">
              <Music className="w-4 h-4" />
              <span>Telegram Music</span>
            </div>
            <button
              onClick={() => openModal(null)}
              className="md:hidden p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-text-secondary"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {currentTrack ? (
            <div className="my-5 flex flex-col items-center text-center">
              <div
                style={{ backgroundColor: currentTrack.coverColor }}
                className="w-40 h-40 rounded-2xl shadow-lg flex items-center justify-center text-white mb-4 overflow-hidden"
              >
                {currentTrack.artwork ? (
                  <img
                    src={currentTrack.artwork}
                    alt={currentTrack.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Disc3 className={`w-16 h-16 opacity-90 ${isPlaying ? 'animate-spin' : ''}`} />
                )}
              </div>

              <h3 className="text-[18px] font-bold text-tg-text-primary dark:text-white truncate max-w-full">
                {currentTrack.title}
              </h3>
              <p className="text-[13.5px] text-tg-text-secondary dark:text-tg-text-dark-secondary mt-0.5">
                {currentTrack.artist}
                {currentTrack.album ? ` • ${currentTrack.album}` : ''}
              </p>

              {/* Waveform */}
              <div className="w-full mt-5">
                <WaveformVisualizer
                  bars={waveformBars}
                  progress={progressRatio}
                  onSeek={(ratio) => seek(ratio * (duration || currentTrack.duration))}
                  height={34}
                />
              </div>

              {/* Scrubber */}
              <div className="w-full mt-3">
                <input
                  type="range"
                  min={0}
                  max={duration || currentTrack.duration || 1}
                  step={0.1}
                  value={currentTime}
                  onChange={(e) => seek(Number(e.target.value))}
                  className="tg-slider w-full h-1.5 rounded-lg bg-black/10 dark:bg-white/15"
                />
                <div className="flex justify-between text-[11.5px] text-tg-text-secondary dark:text-tg-text-dark-secondary mt-1">
                  <span>{formatDuration(currentTime)}</span>
                  <span>{formatDuration(duration || currentTrack.duration)}</span>
                </div>
              </div>

              {/* Playback Controls */}
              <div className="flex items-center justify-center gap-4 mt-4">
                <button
                  onClick={toggleShuffle}
                  className={`p-2 rounded-full transition ${
                    shuffle
                      ? 'text-tg-blue bg-tg-blue/10'
                      : 'text-tg-text-secondary hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                  title="Shuffle"
                >
                  <Shuffle className="w-4 h-4" />
                </button>
                <button
                  onClick={prevTrack}
                  className="p-2.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-text-primary dark:text-white"
                  title="Previous Track"
                >
                  <SkipBack className="w-5 h-5" />
                </button>
                <button
                  onClick={() => {
                    if (currentTrackId !== currentTrack.id) {
                      playTrack(currentTrack);
                    } else {
                      togglePlay();
                    }
                  }}
                  className="w-12 h-12 rounded-full bg-tg-blue hover:bg-tg-blue-dark text-white flex items-center justify-center shadow-md transition active:scale-95"
                  title={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying && currentTrackId === currentTrack.id ? (
                    <Pause className="w-5 h-5" />
                  ) : (
                    <Play className="w-5 h-5 ml-0.5" />
                  )}
                </button>
                <button
                  onClick={nextTrack}
                  className="p-2.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-text-primary dark:text-white"
                  title="Next Track"
                >
                  <SkipForward className="w-5 h-5" />
                </button>
                <button
                  onClick={cycleRepeat}
                  className={`p-2 rounded-full transition ${
                    repeatMode !== 'off'
                      ? 'text-tg-blue bg-tg-blue/10'
                      : 'text-tg-text-secondary hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                  title={`Repeat: ${repeatMode}`}
                >
                  {repeatMode === 'one' ? (
                    <Repeat1 className="w-4 h-4" />
                  ) : (
                    <Repeat className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="my-12 text-center text-tg-text-secondary">Playlist is empty</div>
          )}

          {/* Bottom Controls: Volume, Speed, Download, Share */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-tg-border-light dark:border-tg-border-dark">
            <div className="flex items-center gap-2">
              <button
                onClick={toggleMute}
                className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-text-secondary dark:text-tg-text-dark-secondary"
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={isMuted ? 0 : volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="tg-slider w-20 h-1 rounded-lg bg-black/15 dark:bg-white/20"
              />
            </div>

            <div className="flex items-center gap-1">
              {speeds.map((sp) => (
                <button
                  key={sp}
                  onClick={() => setPlaybackRate(sp)}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold transition ${
                    playbackRate === sp
                      ? 'bg-tg-blue text-white'
                      : 'text-tg-text-secondary hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  {sp}x
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleDownload}
                disabled={!currentTrack}
                className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-text-secondary dark:text-tg-text-dark-secondary disabled:opacity-40"
                title="Download Audio"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                onClick={handleShareToChat}
                disabled={!currentTrack || !activeChatId}
                className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-blue disabled:opacity-40"
                title="Share in Active Chat"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Playlist & Upload */}
        <div className="w-full md:w-[300px] flex flex-col bg-white dark:bg-tg-bg-dark max-h-[340px] md:max-h-none">
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-tg-border-light dark:border-tg-border-dark">
            <span className="font-semibold text-[14.5px] text-tg-text-primary dark:text-white">
              Playlist ({playlist.length})
            </span>
            <div className="flex items-center gap-1.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={handleUploadAudio}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-tg-blue/10 text-tg-blue hover:bg-tg-blue/20 text-[12px] font-semibold transition"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload MP3
              </button>
              <button
                onClick={() => openModal(null)}
                className="hidden md:flex p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-tg-text-secondary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {playlist.map((track) => {
              const active = track.id === currentTrackId;
              return (
                <div
                  key={track.id}
                  onClick={() => playTrack(track)}
                  className={`group flex items-center gap-2.5 p-2 rounded-xl cursor-pointer transition ${
                    active
                      ? 'bg-tg-blue/10 text-tg-blue'
                      : 'hover:bg-black/[0.04] dark:hover:bg-white/[0.05] text-tg-text-primary dark:text-white'
                  }`}
                >
                  <div
                    style={{ backgroundColor: track.coverColor }}
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-white shrink-0"
                  >
                    {active && isPlaying ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4 ml-0.5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-semibold truncate">{track.title}</div>
                    <div className="text-[11.5px] text-tg-text-secondary dark:text-tg-text-dark-secondary truncate">
                      {track.artist} • {formatDuration(track.duration)}
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeTrack(track.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded-full hover:bg-red-500/10 text-red-500 transition"
                    title="Remove from playlist"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
