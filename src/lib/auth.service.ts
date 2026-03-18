// src/lib/auth.service.ts
import { api, tokenStorage } from './api';
import { AuthResponse } from '@/types';

export const authService = {
  async register(name: string, email: string, password: string): Promise<AuthResponse> {
    const { data } = await api.post('/auth/register', { name, email, password });
    return data.data as AuthResponse;
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    const { data } = await api.post('/auth/login', { email, password });
    return data.data as AuthResponse;
  },

  async logout(refreshToken: string): Promise<void> {
    await api.post('/auth/logout', { refreshToken }).catch(() => {});
    tokenStorage.clear();
  },

  saveSession(auth: AuthResponse) {
    tokenStorage.setTokens(auth.accessToken, auth.refreshToken);
    localStorage.setItem('user', JSON.stringify(auth.user));
  },

  getStoredUser() {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  },
};
