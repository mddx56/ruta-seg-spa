import { useLocation } from 'react-router-dom'

/** Un enlace está activo si la ruta es la suya o cuelga de ella (`/micros/routes` activa `/micros/routes/5`). */
export default function useCheckActiveNav() {
    const { pathname } = useLocation()
    const checkActiveNav = (nav: string) => {
        if (nav === '/') return pathname === '/'
        return pathname === nav || pathname.startsWith(`${nav}/`)
    }
    return { checkActiveNav }
}
