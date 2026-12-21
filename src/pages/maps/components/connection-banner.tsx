import { WifiOff } from 'lucide-react'

import { useRealtimeStore } from '@/stores/realtime-store'

/** Avisa solo cuando falla la conexión en vivo; si todo va bien no se muestra. */
export function ConnectionBanner() {
    const failing = useRealtimeStore((state) => state.error !== null)
    if (!failing) return null

    return (
        <div
            role='status'
            className='absolute bottom-4 left-1/2 z-[1000] flex -translate-x-1/2 items-center gap-2 rounded-full border border-amber-500/40 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800 shadow-lg dark:bg-amber-950 dark:text-amber-200'
        >
            <WifiOff className='size-3.5' aria-hidden />
            Reconectando… los datos pueden estar desactualizados
        </div>
    )
}
