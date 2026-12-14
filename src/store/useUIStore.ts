import { create } from 'zustand';
import { CallState } from '../types';

export type ModalType =
  | null
  | 'contacts'
  | 'createGroup'
  | 'createChannel'
  | 'editProfile'
  | 'userProfile'
  | 'forward'
  | 'fullMusic'
  | 'lightbox';

interface UIState {
  darkMode: boolean;
  isMainMenuOpen: boolean;
  isRightPanelOpen: boolean;
  rightPanelTab: 'info' | 'media' | 'music' | 'members';
  activeModal: ModalType;
  profileTargetUserId: string | null;
  lightboxMedia: { url: string; type: 'image' | 'video'; name?: string } | null;
  mobileChatOpen: boolean;
  call: CallState;

  toggleDarkMode: () => void;
  setMainMenuOpen: (open: boolean) => void;
  setRightPanelOpen: (open: boolean, tab?: 'info' | 'media' | 'music' | 'members') => void;
  openModal: (modal: ModalType, targetUserId?: string) => void;
  openLightbox: (media: { url: string; type: 'image' | 'video'; name?: string }) => void;
  setMobileChatOpen: (open: boolean) => void;
  startCall: (chatId: string, type: 'voice' | 'video') => void;
  endCall: () => void;
  toggleCallMute: () => void;
  toggleCallVideo: () => void;
  toggleCallSpeaker: () => void;
}

const savedTheme = localStorage.getItem('tg_dark_mode') === 'true';
if (savedTheme) {
  document.documentElement.classList.add('dark');
}

export const useUIStore = create<UIState>((set) => ({
  darkMode: savedTheme,
  isMainMenuOpen: false,
  isRightPanelOpen: false,
  rightPanelTab: 'info',
  activeModal: null,
  profileTargetUserId: null,
  lightboxMedia: null,
  mobileChatOpen: false,
  call: {
    active: false,
    chatId: null,
    type: 'voice',
    status: 'ended',
    isMuted: false,
    isVideoOff: false,
    isSpeakerOn: true,
  },

  toggleDarkMode: () =>
    set((s) => {
      const next = !s.darkMode;
      localStorage.setItem('tg_dark_mode', String(next));
      if (next) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return { darkMode: next };
    }),

  setMainMenuOpen: (open) => set({ isMainMenuOpen: open }),

  setRightPanelOpen: (open, tab) =>
    set((s) => ({
      isRightPanelOpen: open,
      rightPanelTab: tab ?? s.rightPanelTab,
    })),

  openModal: (modal, targetUserId) =>
    set({
      activeModal: modal,
      profileTargetUserId: targetUserId ?? null,
      isMainMenuOpen: false,
    }),

  openLightbox: (media) => set({ activeModal: 'lightbox', lightboxMedia: media }),

  setMobileChatOpen: (open) => set({ mobileChatOpen: open }),

  startCall: (chatId, type) => {
    set({
      call: {
        active: true,
        chatId,
        type,
        status: 'ringing',
        isMuted: false,
        isVideoOff: type === 'voice',
        isSpeakerOn: true,
      },
    });
    setTimeout(() => {
      set((s) =>
        s.call.active && s.call.chatId === chatId
          ? { call: { ...s.call, status: 'connected', startedAt: Date.now() } }
          : s
      );
    }, 1800);
  },

  endCall: () =>
    set({
      call: {
        active: false,
        chatId: null,
        type: 'voice',
        status: 'ended',
        isMuted: false,
        isVideoOff: false,
        isSpeakerOn: true,
      },
    }),

  toggleCallMute: () =>
    set((s) => ({ call: { ...s.call, isMuted: !s.call.isMuted } })),
  toggleCallVideo: () =>
    set((s) => ({ call: { ...s.call, isVideoOff: !s.call.isVideoOff } })),
  toggleCallSpeaker: () =>
    set((s) => ({ call: { ...s.call, isSpeakerOn: !s.call.isSpeakerOn } })),
}));
