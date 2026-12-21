import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { AuthState, User } from '@/types/auth';
import type { Access } from '@/types/access';
import { setTenantOverride } from '@/lib/tenant';

const TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'auth_refresh_token';
const USER_KEY = 'auth_user';

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      access: null,
      isAuthenticated: false,
      pendingEmail: null,

      login: (token: string, user: User, refreshToken?: string, access?: Access | null) => {
        set({ token, user, isAuthenticated: true, ...(access !== undefined && { access }) });

        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem(USER_KEY, JSON.stringify(user));

        if (refreshToken) {
          localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
        }
      },

      logout: () => {

        set({ token: null, user: null, access: null, isAuthenticated: false });
        // Si quedara, el próximo login iría con X-Tenant de otra empresa y la API lo rechazaría.
        setTenantOverride(null);

        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      },

      setAccess: (access: Access | null) => set({ access }),

      setUser: (user: User) => {
        set({ user });
        localStorage.setItem(USER_KEY, JSON.stringify(user));
      },

      getToken: () => {
        return get().token || localStorage.getItem(TOKEN_KEY);
      },

      initialize: () => { },

      setPendingEmail: (email: string) => set({ pendingEmail: email }),
      clearPendingEmail: () => set({ pendingEmail: null }),
    }),
    {
      name: 'auth-storage-zustand',
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        if (!state?.token) {
          const localToken = localStorage.getItem(TOKEN_KEY);
          const localUser = localStorage.getItem(USER_KEY);
          if (localToken && localUser) {
            useAuthStore.setState({
              token: localToken,
              user: JSON.parse(localUser),
              isAuthenticated: true
            });
          }
        }
      }
    }
  )
);