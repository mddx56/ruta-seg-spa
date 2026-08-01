import { useEffect, useState } from 'react';

// Fuerza un re-render periódico para reevaluar estados dependientes del tiempo
// (p. ej. si una posición ya está obsoleta) sin depender de que llegue un evento nuevo.
export function useNow(intervalMs: number = 5_000): number {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const id = setInterval(() => setNow(Date.now()), intervalMs);
        return () => clearInterval(id);
    }, [intervalMs]);

    return now;
}
