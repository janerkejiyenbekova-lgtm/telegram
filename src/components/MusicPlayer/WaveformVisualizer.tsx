import React from 'react';

interface WaveformVisualizerProps {
  bars: number[];
  progress: number; // 0 to 1
  isPlaying?: boolean;
  onSeek?: (ratio: number) => void;
  activeColor?: string;
  inactiveColor?: string;
  height?: number;
}

export const WaveformVisualizer: React.FC<WaveformVisualizerProps> = ({
  bars,
  progress,
  onSeek,
  activeColor = 'bg-tg-blue',
  inactiveColor = 'bg-black/20 dark:bg-white/25',
  height = 28,
}) => {
  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!onSeek) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    onSeek(ratio);
  };

  return (
    <div
      onClick={handleClick}
      style={{ height }}
      className={`flex items-center gap-[2px] w-full ${onSeek ? 'cursor-pointer' : ''}`}
      role={onSeek ? 'slider' : undefined}
      aria-label="Audio waveform"
    >
      {bars.map((amp, i) => {
        const barRatio = (i + 1) / bars.length;
        const isActive = barRatio <= progress;
        const barHeight = Math.max(20, Math.round(amp * 100));
        return (
          <div
            key={i}
            style={{ height: `${barHeight}%` }}
            className={`flex-1 min-w-[2px] rounded-full transition-colors duration-100 ${
              isActive ? activeColor : inactiveColor
            }`}
          />
        );
      })}
    </div>
  );
};
