import React from 'react';
import { Play, Pause, Download, Music } from 'lucide-react';
import { Attachment, Track } from '../../types';
import { useMusicStore } from '../../store/useMusicStore';
import { formatDuration, formatFileSize, pickAvatarColor } from '../../utils/formatters';
import { generateWaveform } from '../../utils/audioSynth';
import { WaveformVisualizer } from '../MusicPlayer/WaveformVisualizer';

interface AudioMessageBubbleProps {
  attachment: Attachment;
  isVoice: boolean;
  isOutgoing: boolean;
  messageId: string;
  chatId: string;
}

export const AudioMessageBubble: React.FC<AudioMessageBubbleProps> = ({
  attachment,
  isVoice,
  isOutgoing,
  messageId,
  chatId,
}) => {
  const {
    currentTrackId,
    isPlaying,
    currentTime,
    duration,
    playbackRate,
    playTrack,
    seek,
    setPlaybackRate,
  } = useMusicStore();

  const trackId = `msg-audio-${messageId}`;
  const isCurrent = currentTrackId === trackId;
  const playingNow = isCurrent && isPlaying;
  const totalDur = (isCurrent && duration > 0 ? duration : attachment.duration) || 10;
  const progress = isCurrent ? Math.min(1, currentTime / totalDur) : 0;

  const bars = attachment.waveform || generateWaveform(36, messageId.length);

  const handleTogglePlay = () => {
    const track: Track = {
      id: trackId,
      title: attachment.title || (isVoice ? 'Voice Message' : attachment.name),
      artist: attachment.artist || (isVoice ? 'Voice Note' : 'Audio Track'),
      duration: attachment.duration || 10,
      url: attachment.url,
      artwork: attachment.artwork,
      coverColor: pickAvatarColor(attachment.name),
      chatId,
      messageId,
      addedAt: new Date().toISOString(),
    };
    playTrack(track);
  };

  const handleSeek = (ratio: number) => {
    if (!isCurrent) {
      handleTogglePlay();
    }
    seek(ratio * totalDur);
  };

  const cycleSpeed = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = playbackRate === 1 ? 1.5 : playbackRate === 1.5 ? 2 : 1;
    setPlaybackRate(next);
  };

  return (
    <div className="flex items-center gap-3 min-w-[230px] max-w-[300px] py-0.5">
      <button
        onClick={handleTogglePlay}
        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition active:scale-95 ${
          isOutgoing
            ? 'bg-tg-blue text-white dark:bg-white dark:text-tg-dark-accent'
            : 'bg-tg-blue text-white'
        }`}
        title={playingNow ? 'Pause' : 'Play'}
      >
        {playingNow ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
      </button>

      <div className="flex-1 min-w-0">
        {!isVoice && (
          <div className="flex items-center gap-1 mb-0.5">
            <Music className="w-3 h-3 text-tg-blue dark:text-white/80 shrink-0" />
            <span className="text-[13px] font-semibold truncate text-tg-text-primary dark:text-white">
              {attachment.title || attachment.name}
            </span>
          </div>
        )}

        <WaveformVisualizer
          bars={bars}
          progress={progress}
          onSeek={handleSeek}
          height={24}
          activeColor={isOutgoing ? 'bg-tg-blue dark:bg-white' : 'bg-tg-blue'}
          inactiveColor={
            isOutgoing
              ? 'bg-black/20 dark:bg-white/30'
              : 'bg-black/20 dark:bg-white/25'
          }
        />

        <div className="flex items-center justify-between text-[11px] text-tg-text-secondary dark:text-white/75 mt-1">
          <span>
            {isCurrent ? formatDuration(currentTime) : formatDuration(totalDur)}
            {!isVoice && ` • ${formatFileSize(attachment.size)}`}
          </span>

          <div className="flex items-center gap-1.5">
            {isCurrent && (
              <button
                onClick={cycleSpeed}
                className="px-1.5 py-0.2 rounded bg-black/10 dark:bg-white/20 font-semibold text-[10px]"
              >
                {playbackRate}x
              </button>
            )}
            {!isVoice && (
              <a
                href={attachment.url}
                download={attachment.name}
                onClick={(e) => e.stopPropagation()}
                className="hover:text-tg-blue"
                title="Download"
              >
                <Download className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
