'use client';

import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';

function subscribe(listener) {
  window.addEventListener('storage', listener);
  return () => window.removeEventListener('storage', listener);
}

// undefined during prerender, null when no session exists in the browser.
export function useBrowserRecord(key = 'qihome_user_profile') {
  const value = useSyncExternalStore(subscribe, () => localStorage.getItem(key), () => undefined);
  return useMemo(() => {
    try {
      return value === undefined ? undefined : JSON.parse(value);
    } catch {
      return null;
    }
  }, [value]);
}

export function useDashboardProfile(role) {
  const router = useRouter();
  const profile = useBrowserRecord();
  const allowed = profile?.role === 'admin' || profile?.role === role;
  useEffect(() => {
    if (profile !== undefined && !allowed) router.replace(profile ? '/' : '/login');
  }, [router, profile, allowed]);
  return allowed ? profile : null;
}
