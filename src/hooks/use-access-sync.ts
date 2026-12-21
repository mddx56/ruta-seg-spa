import { useEffect } from 'react';

import { ACCESS_STALE_EVENT } from '@/lib/permissions';
import { iamService } from '@/services/iam-service';
import { useAuthStore } from '@/stores/auth-store';

/** Mantiene `access` al día: lo pide al abrir la app y cada vez que la pestaña vuelve o la API avisa que cambió. */
export function useAccessSync() {
  const token = useAuthStore((state) => state.token);

  useEffect(() => {
    if (!token) return undefined;

    let cancelled = false;
    const refresh = () => {
      iamService
        .me()
        .then((access) => {
          if (!cancelled) useAuthStore.getState().setAccess(access);
        })
        .catch(() => undefined);
    };
    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') refresh();
    };

    refresh();
    window.addEventListener(ACCESS_STALE_EVENT, refresh);
    document.addEventListener('visibilitychange', refreshWhenVisible);
    return () => {
      cancelled = true;
      window.removeEventListener(ACCESS_STALE_EVENT, refresh);
      document.removeEventListener('visibilitychange', refreshWhenVisible);
    };
  }, [token]);
}
