import { parseMapsInput, type GeoPoint } from '@/lib/google-maps'

export type LocationResolution = { status: 'ok'; point: GeoPoint } | { status: 'error'; message: string }

export const LOCATION_MESSAGES = {
    empty: 'Pega un enlace de Google Maps o unas coordenadas.',
    invalid: 'No reconocemos ese texto. Usa un enlace de Google Maps o coordenadas como -17.78629, -63.18117.',
    noCoordinates:
        'Ese enlace no trae coordenadas. En Google Maps haz clic derecho sobre el lugar, copia las coordenadas y pégalas aquí.',
    resolveFailed: 'No pudimos abrir el enlace corto. Copia las coordenadas desde Google Maps y pégalas aquí.',
    placeNotFound: 'No encontramos ese lugar. Prueba con otra dirección o pega un enlace de Google Maps.',
    searchFailed: 'No pudimos buscar direcciones ahora. Pega un enlace de Google Maps o unas coordenadas.',
} as const

export type ShortLinkResolver = (url: string) => Promise<string>

/**
 * Convierte lo pegado en un punto. Los enlaces cortos se siguen con `resolveShortLink`,
 * que se inyecta para no atar la lógica a la API ni al navegador.
 */
export async function resolveLocationInput(text: string, resolveShortLink: ShortLinkResolver): Promise<LocationResolution> {
    if (!text.trim()) return { status: 'error', message: LOCATION_MESSAGES.empty }

    const first = parseMapsInput(text)
    if (first.kind === 'point') return { status: 'ok', point: first.point }
    if (first.kind === 'invalid') return { status: 'error', message: LOCATION_MESSAGES.invalid }
    if (first.kind === 'no-coordinates') return { status: 'error', message: LOCATION_MESSAGES.noCoordinates }

    try {
        const second = parseMapsInput(await resolveShortLink(first.url))
        if (second.kind === 'point') return { status: 'ok', point: second.point }
    } catch {
        return { status: 'error', message: LOCATION_MESSAGES.resolveFailed }
    }
    return { status: 'error', message: LOCATION_MESSAGES.noCoordinates }
}

const MIN_ADDRESS_LENGTH = 3

/** Texto libre que no es enlace ni coordenadas: se busca como dirección o nombre de lugar. */
export function isAddressQuery(text: string): boolean {
    return text.trim().length >= MIN_ADDRESS_LENGTH && parseMapsInput(text).kind === 'invalid'
}
