import { create } from 'zustand';
import { Track } from '../types';
import { getDemoTracks } from '../services/demoData';

export type RepeatMode = 'off' | 'all' | 'one';

interface MusicState {
  playlist: Track[];
  currentTrackId: string | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  playbackRate: number;
  repeatMode: RepeatMode;
  shuffle: boolean;

  initAudio: () => void;
  playTrack: (track: Track) => void;
  playById: (id: string) => void;
  togglePlay: () => void;
  pause: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  seek: (time: number) => void;
  setVolume: (vol: number) => void;
  toggleMute: () => void;
  setPlaybackRate: (rate: number) => void;
  cycleRepeat: () => void;
  toggleShuffle: () => void;
  addTrack: (track: Track, autoPlay?: boolean) => void;
  removeTrack: (id: string) => void;
  closePlayer: () => void;
}

let audioEl: HTMLAudioElement | null = null;
let listenersAttached = false;

function getAudio(): HTMLAudioElement {
  if (!audioEl) {
    audioEl = new Audio();
    audioEl.preload = 'metadata';
  }
  return audioEl;
}

export const useMusicStore = create<MusicState>((set, get) => ({
  playlist: getDemoTracks(),
  currentTrackId: null,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 0.85,
  isMuted: false,
  playbackRate: 1,
  repeatMode: 'all',
  shuffle: false,

  initAudio: () => {
    const audio = getAudio();
    if (listenersAttached) return;
    listenersAttached = true;

    audio.volume = get().volume;

    audio.addEventListener('timeupdate', () => {
      set({ currentTime: audio.currentTime });
    });

    audio.addEventListener('loadedmetadata', () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        set({ duration: audio.duration });
      }
    });

    audio.addEventListener('ended', () => {
      const state = get();
      if (state.repeatMode === 'one') {
        audio.currentTime = 0;
        audio.play().catch(() => {});
        return;
      }
      state.nextTrack();
    });
  },

  playTrack: (track) => {
    get().initAudio();
    const audio = getAudio();
    const exists = get().playlist.some((t) => t.id === track.id);
    if (!exists) {
      set((s) => ({ playlist: [track, ...s.playlist] }));
    }

    if (get().currentTrackId === track.id && audio.src) {
      get().togglePlay();
      return;
    }

    audio.src = track.url;
    audio.playbackRate = get().playbackRate;
    audio.volume = get().isMuted ? 0 : get().volume;
    set({
      currentTrackId: track.id,
      isPlaying: true,
      currentTime: 0,
      duration: track.duration || 0,
    });
    audio.play().catch(() => set({ isPlaying: false }));
  },

  playById: (id) => {
    const track = get().playlist.find((t) => t.id === id);
    if (track) get().playTrack(track);
  },

  togglePlay: () => {
    get().initAudio();
    const audio = getAudio();
    const { isPlaying, currentTrackId, playlist } = get();
    if (!currentTrackId && playlist.length > 0) {
      get().playTrack(playlist[0]);
      return;
    }
    if (isPlaying) {
      audio.pause();
      set({ isPlaying: false });
    } else {
      audio.play().catch(() => {});
      set({ isPlaying: true });
    }
  },

  pause: () => {
    const audio = getAudio();
    audio.pause();
    set({ isPlaying: false });
  },

  nextTrack: () => {
    const { playlist, currentTrackId, shuffle, repeatMode } = get();
    if (playlist.length === 0) return;

    if (shuffle && playlist.length > 1) {
      const others = playlist.filter((t) => t.id !== currentTrackId);
      const next = others[Math.floor(Math.random() * others.length)];
      get().playTrack(next);
      return;
    }

    const idx = playlist.findIndex((t) => t.id === currentTrackId);
    const nextIdx = idx + 1;
    if (nextIdx >= playlist.length) {
      if (repeatMode === 'all') {
        get().playTrack(playlist[0]);
      } else {
        get().pause();
        set({ currentTime: 0 });
      }
    } else {
      get().playTrack(playlist[nextIdx]);
    }
  },

  prevTrack: () => {
    const audio = getAudio();
    const { playlist, currentTrackId, currentTime } = get();
    if (playlist.length === 0) return;

    if (currentTime > 3) {
      audio.currentTime = 0;
      set({ currentTime: 0 });
      return;
    }

    const idx = playlist.findIndex((t) => t.id === currentTrackId);
    const prevIdx = idx <= 0 ? playlist.length - 1 : idx - 1;
    get().playTrack(playlist[prevIdx]);
  },

  seek: (time) => {
    const audio = getAudio();
    if (Number.isFinite(time)) {
      audio.currentTime = time;
      set({ currentTime: time });
    }
  },

  setVolume: (vol) => {
    const audio = getAudio();
    const clamped = Math.max(0, Math.min(1, vol));
    audio.volume = clamped;
    set({ volume: clamped, isMuted: clamped === 0 });
  },

  toggleMute: () => {
    const audio = getAudio();
    const { isMuted, volume } = get();
    if (isMuted) {
      audio.volume = volume > 0 ? volume : 0.7;
      set({ isMuted: false, volume: volume > 0 ? volume : 0.7 });
    } else {
      audio.volume = 0;
      set({ isMuted: true });
    }
  },

  setPlaybackRate: (rate) => {
    const audio = getAudio();
    audio.playbackRate = rate;
    set({ playbackRate: rate });
  },

  cycleRepeat: () =>
    set((s) => ({
      repeatMode: s.repeatMode === 'off' ? 'all' : s.repeatMode === 'all' ? 'one' : 'off',
    })),

  toggleShuffle: () => set((s) => ({ shuffle: !s.shuffle })),

  addTrack: (track, autoPlay = false) => {
    set((s) => ({
      playlist: [track, ...s.playlist.filter((t) => t.id !== track.id)],
    }));
    if (autoPlay) {
      get().playTrack(track);
    }
  },

  removeTrack: (id) => {
    const { currentTrackId, nextTrack } = get();
    if (currentTrackId === id) {
      nextTrack();
    }
    set((s) => ({
      playlist: s.playlist.filter((t) => t.id !== id),
      currentTrackId: s.currentTrackId === id ? null : s.currentTrackId,
    }));
  },

  closePlayer: () => {
    const audio = getAudio();
    audio.pause();
    audio.currentTime = 0;
    set({ currentTrackId: null, isPlaying: false, currentTime: 0 });
  },
}));
