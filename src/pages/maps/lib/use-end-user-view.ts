import { useAuthStore } from '@/stores/auth-store'

const END_USER_ROLE_CODE = 'user'

/** El cliente final (rol `user`) ve el monitoreo a pantalla completa; los demás roles conservan la vista actual. */
export function useEndUserView(): boolean {
    return useAuthStore((state) => state.access?.role?.code === END_USER_ROLE_CODE)
}
