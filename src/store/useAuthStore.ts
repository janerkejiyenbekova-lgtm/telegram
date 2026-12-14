import { create } from 'zustand';
import { User } from '../types';
import { apiRequest } from '../services/api';
import { DEMO_CURRENT_USER } from '../services/demoData';
import { connectSocket, disconnectSocket } from '../services/socket';

interface AuthState {
  currentUser: User | null;
  token: string | null;
  isDemoMode: boolean;
  isLoading: boolean;
  error: string | null;

  initAuth: () => Promise<void>;
  login: (username: string, password: string) => Promise<boolean>;
  register: (payload: {
    name: string;
    username: string;
    phone?: string;
    password: string;
  }) => Promise<boolean>;
  loginDemo: () => void;
  logout: () => void;
  updateProfile: (patch: Partial<User>) => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  currentUser: null,
  token: localStorage.getItem('tg_token'),
  isDemoMode: localStorage.getItem('tg_demo_mode') === 'true',
  isLoading: false,
  error: null,

  initAuth: async () => {
    const token = localStorage.getItem('tg_token');
    const isDemo = localStorage.getItem('tg_demo_mode') === 'true';

    if (isDemo || token === 'demo-token') {
      const savedUser = localStorage.getItem('tg_demo_user');
      const user = savedUser ? JSON.parse(savedUser) : DEMO_CURRENT_USER;
      set({ currentUser: user, token: 'demo-token', isDemoMode: true });
      return;
    }

    if (!token) return;

    set({ isLoading: true });
    try {
      const data = await apiRequest<{ user: User }>('/auth/me');
      set({ currentUser: data.user, token, isDemoMode: false, isLoading: false });
      connectSocket(data.user.id);
    } catch {
      localStorage.removeItem('tg_token');
      set({ currentUser: null, token: null, isLoading: false });
    }
  },

  login: async (username, password) => {
    set({ isLoading: true, error: null });
    try {
      const data = await apiRequest<{ token: string; user: User }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      localStorage.setItem('tg_token', data.token);
      localStorage.setItem('tg_demo_mode', 'false');
      set({
        currentUser: data.user,
        token: data.token,
        isDemoMode: false,
        isLoading: false,
      });
      connectSocket(data.user.id);
      return true;
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Login failed',
        isLoading: false,
      });
      return false;
    }
  },

  register: async (payload) => {
    set({ isLoading: true, error: null });
    try {
      const data = await apiRequest<{ token: string; user: User }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      localStorage.setItem('tg_token', data.token);
      localStorage.setItem('tg_demo_mode', 'false');
      set({
        currentUser: data.user,
        token: data.token,
        isDemoMode: false,
        isLoading: false,
      });
      connectSocket(data.user.id);
      return true;
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Registration failed',
        isLoading: false,
      });
      return false;
    }
  },

  loginDemo: () => {
    const savedUser = localStorage.getItem('tg_demo_user');
    const user = savedUser ? JSON.parse(savedUser) : DEMO_CURRENT_USER;
    localStorage.setItem('tg_token', 'demo-token');
    localStorage.setItem('tg_demo_mode', 'true');
    localStorage.setItem('tg_demo_user', JSON.stringify(user));
    set({
      currentUser: user,
      token: 'demo-token',
      isDemoMode: true,
      error: null,
    });
  },

  logout: () => {
    disconnectSocket();
    localStorage.removeItem('tg_token');
    localStorage.removeItem('tg_demo_mode');
    set({ currentUser: null, token: null, isDemoMode: false });
  },

  updateProfile: async (patch) => {
    const { currentUser, isDemoMode } = get();
    if (!currentUser) return;
    const updated = { ...currentUser, ...patch };
    set({ currentUser: updated });

    if (isDemoMode) {
      localStorage.setItem('tg_demo_user', JSON.stringify(updated));
      return;
    }

    try {
      const data = await apiRequest<{ user: User }>('/users/profile', {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      set({ currentUser: data.user });
    } catch {
      // keep optimistic update
    }
  },

  clearError: () => set({ error: null }),
}));
