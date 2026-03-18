// src/store/auth.store.ts
import { create } from 'zustand';
import { User } from '@/types';
import { authService } from '@/lib/auth.service';
import { tokenStorage } from '@/lib/api';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hydrate: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: false,
  isAuthenticated: false,

  hydrate: () => {
    const user = authService.getStoredUser();
    const token = tokenStorage.getAccess();
    if (user && token) {
      set({ user, isAuthenticated: true });
    }
  },

  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const auth = await authService.login(email, password);
      authService.saveSession(auth);
      set({ user: auth.user, isAuthenticated: true });
    } finally {
      set({ isLoading: false });
    }
  },

  register: async (name, email, password) => {
    set({ isLoading: true });
    try {
      const auth = await authService.register(name, email, password);
      authService.saveSession(auth);
      set({ user: auth.user, isAuthenticated: true });
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    const refreshToken = tokenStorage.getRefresh() || '';
    await authService.logout(refreshToken);
    set({ user: null, isAuthenticated: false });
  },
}));
