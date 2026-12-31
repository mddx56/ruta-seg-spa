import { useAuthStore } from '@/stores/auth-store';

/** Para que cada store descarte lo de la cuenta que sale, sea cual sea la causa del cierre. */
export function onSessionEnd(reset: () => void): void {
  useAuthStore.subscribe((state, previous) => {
    if (previous.isAuthenticated && !state.isAuthenticated) reset();
  });
}
