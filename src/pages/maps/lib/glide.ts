export type LngLat = [number, number]

// Cerca de 1 km: un salto mayor es una reconexión y el vehículo va directo.
const MAX_GLIDE_DEGREES = 0.01

/** Vehículos que se desplazan desde su posición dibujada hasta la nueva. */
export function glidingMoves(drawn: Map<string, LngLat>, collection: GeoJSON.FeatureCollection<GeoJSON.Point>): Map<string, LngLat> {
    const moves = new Map<string, LngLat>()
    collection.features.forEach((feature) => {
        const imei = feature.properties?.imei as string
        const from = drawn.get(imei)
        const [lng, lat] = feature.geometry.coordinates
        if (!from || (from[0] === lng && from[1] === lat)) return
        if (Math.abs(lng - from[0]) <= MAX_GLIDE_DEGREES && Math.abs(lat - from[1]) <= MAX_GLIDE_DEGREES) moves.set(imei, from)
    })
    return moves
}

export function glideFrame(
    collection: GeoJSON.FeatureCollection<GeoJSON.Point>,
    moves: Map<string, LngLat>,
    progress: number,
): GeoJSON.FeatureCollection<GeoJSON.Point> {
    return {
        ...collection,
        features: collection.features.map((feature) => {
            const from = moves.get(feature.properties?.imei as string)
            if (!from) return feature
            const [lng, lat] = feature.geometry.coordinates
            const coordinates = [from[0] + (lng - from[0]) * progress, from[1] + (lat - from[1]) * progress]
            return { ...feature, geometry: { type: 'Point', coordinates } }
        }),
    }
}
