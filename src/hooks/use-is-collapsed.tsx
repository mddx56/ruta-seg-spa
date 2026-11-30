import { useEffect, useState } from 'react'

import { usePreferences } from '@/stores/preferences-store'

const MOBILE_QUERY = '(max-width: 767px)'

/** En el celular el menú nunca está colapsado, pero eso no borra lo que la persona eligió en el escritorio. */
export default function useIsCollapsed() {
    const preferred = usePreferences((state) => state.sidebarCollapsed)
    const setPreferred = usePreferences((state) => state.setSidebarCollapsed)
    const [isMobile, setIsMobile] = useState(() => window.matchMedia(MOBILE_QUERY).matches)

    useEffect(() => {
        const query = window.matchMedia(MOBILE_QUERY)
        const onChange = (event: MediaQueryListEvent) => setIsMobile(event.matches)
        query.addEventListener('change', onChange)
        return () => query.removeEventListener('change', onChange)
    }, [])

    return [preferred && !isMobile, setPreferred] as const
}
