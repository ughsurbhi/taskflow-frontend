// src/hooks/useAuthGuard.ts
'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';

export function useAuthGuard() {
  const { isAuthenticated, hydrate } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!isAuthenticated) {
      const stored = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      if (!stored) {
        router.replace('/login');
      }
    }
  }, [isAuthenticated, router]);

  return isAuthenticated;
}

export function useRedirectIfAuthed() {
  const { hydrate } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    hydrate();
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    if (token) {
      router.replace('/dashboard');
    }
  }, [hydrate, router]);
}
