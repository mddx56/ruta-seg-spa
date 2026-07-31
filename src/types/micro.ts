import z from 'zod'

// ────────────────────────────────────────────────────────────
// Routes
// ────────────────────────────────────────────────────────────

export const routeStopSchema = z.object({
    id: z.string().optional(),
    name: z.string().min(1, { message: 'Nombre de parada requerido.' }),
    latitude: z.coerce.number(),
    longitude: z.coerce.number(),
    sequence: z.coerce.number().int().min(1),
})

export type RouteStopFormValues = z.infer<typeof routeStopSchema>

export const routeSchema = z.object({
    name: z.string().min(1, { message: 'Nombre es requerido.' }).max(100),
    description: z.string().max(500).optional().nullable(),
    map_color: z.string().optional().nullable(),
    checkpoint_geofence_id: z.string().optional().nullable(),
    allowed_lap_duration_seconds: z.coerce.number().int().min(0).optional(),
    max_speed_kmh: z.coerce.number().int().min(0).optional(),
    max_stop_duration_seconds: z.coerce.number().int().min(0).optional(),
    geometry: z.string().optional().nullable(),
    stops: z.array(routeStopSchema).optional(),
})

export type RouteFormValues = z.infer<typeof routeSchema>

export interface RouteStop {
    id: string
    name: string
    latitude: number
    longitude: number
    sequence: number
}

export interface Route {
    id: string
    name: string
    description?: string
    map_color?: string
    checkpoint_geofence_id?: string
    allowed_lap_duration_seconds?: number
    max_speed_kmh?: number
    max_stop_duration_seconds?: number
    geometry?: string
    active: boolean
    stops: RouteStop[]
    created_by_id: string
    created_at: string
    status: boolean
}

export interface LiveVehicleResponse {
    vehicle_id: string
    pin_number: string
    latitude: number
    longitude: number
    speed_kmh: number
    last_update_at: string
    seconds_since_update: number
    lap_number?: number
    lap_status?: LapStatus
}

export interface EtaResponse {
    vehicle_id: string
    pin_number: string
    distance_meters: number
    eta_seconds: number
}

// ────────────────────────────────────────────────────────────
// Geofences
// ────────────────────────────────────────────────────────────

export const geofencePointSchema = z.object({
    latitude: z.coerce.number(),
    longitude: z.coerce.number(),
    sequence: z.coerce.number().int().min(1),
})

export const geofenceSchema = z.object({
    name: z.string().min(1, { message: 'Nombre es requerido.' }).max(100),
    type: z.enum(['CIRCLE', 'POLYGON']),
    radius: z.coerce.number().optional().nullable(),
    points: z.array(geofencePointSchema).min(1, { message: 'Se requiere al menos un punto.' }),
})

export type GeofenceFormValues = z.infer<typeof geofenceSchema>

export interface GeofencePoint {
    id?: string
    latitude: number
    longitude: number
    sequence: number
}

export interface Geofence {
    id: string
    name: string
    type: 'CIRCLE' | 'POLYGON'
    radius?: number
    points: GeofencePoint[]
    created_at: string
    status: boolean
}

// ────────────────────────────────────────────────────────────
// Route fares
// ────────────────────────────────────────────────────────────

export const routeFareSchema = z.object({
    route_id: z.string().min(1, { message: 'Ruta es requerida.' }),
    amount_per_lap: z.coerce.number().min(0, { message: 'Monto inválido.' }),
    effective_from: z.string().optional().nullable(),
})

export type RouteFareFormValues = z.infer<typeof routeFareSchema>

export interface RouteFare {
    id: string
    route_id: string
    amount_per_lap: number
    effective_from?: string
    created_at: string
    status: boolean
}

// ────────────────────────────────────────────────────────────
// Vehicle ↔ route assignment
// ────────────────────────────────────────────────────────────

export const vehicleRouteSchema = z.object({
    vehicle_id: z.string().min(1, { message: 'Vehículo es requerido.' }),
    route_id: z.string().min(1, { message: 'Ruta es requerida.' }),
    pin_number: z.string().min(1, { message: 'Número de pin es requerido.' }).max(8),
    assigned_at: z.string().optional().nullable(),
})

export type VehicleRouteFormValues = z.infer<typeof vehicleRouteSchema>

export interface VehicleRoute {
    id: string
    vehicle_id: string
    route_id: string
    pin_number: string
    active: boolean
    assigned_at: string
    created_at: string
    status: boolean
}

// ────────────────────────────────────────────────────────────
// Register micro (one-shot)
// ────────────────────────────────────────────────────────────

export const registerMicroSchema = z.object({
    placa: z.string().min(1, { message: 'Placa es requerida.' }).max(8),
    description: z.string().max(200).optional().nullable(),
    year: z.coerce.number().optional(),
    km_liter: z.coerce.number().optional(),
    chasis: z.string().max(20).optional().nullable(),
    color: z.string().optional().nullable(),
    photo_url: z.string().optional().nullable(),
    user_id: z.string().min(1, { message: 'Dueño es requerido.' }),
    make_id: z.string().min(1, { message: 'Marca es requerida.' }),
    model_name: z.string().min(1, { message: 'Modelo es requerido.' }),
    route_id: z.string().optional().nullable(),
    pin_number: z.string().optional().nullable(),
}).refine((data) => !data.route_id || !!data.pin_number, {
    message: 'El pin es requerido si se asigna una ruta.',
    path: ['pin_number'],
})

export type RegisterMicroFormValues = z.infer<typeof registerMicroSchema>

export interface RegisterMicroRequest {
    placa: string
    description?: string
    year?: number
    km_liter?: number
    chasis?: string
    color?: string
    photo_url?: string
    user_id: string
    model_id?: string
    make_id?: string
    model_name?: string
    route_id?: string
    pin_number?: string
}

export interface RegisterMicroVehicle {
    id: string
    placa: string
    description?: string
    chasis?: string
    year?: number
    km_liter?: number
    color?: string
    photo_url?: string
    user_id: string
    model_id: string
    created_at: string
    status: boolean
}

export interface RegisterMicroResponse {
    vehicle: RegisterMicroVehicle
    vehicle_route?: VehicleRoute
}

// ────────────────────────────────────────────────────────────
// Laps
// ────────────────────────────────────────────────────────────

export type LapStatus = 'IN_PROGRESS' | 'ON_TIME' | 'LATE' | 'TOO_FAST'
export type ChargeStatus = 'PENDING' | 'PAID'

export interface LapCharge {
    id: string
    amount: number
    charge_status: ChargeStatus
    paid_at?: string | null
}

export interface Lap {
    id: string
    vehicle_id: string
    route_id: string
    lap_number: number
    started_at: string
    ended_at?: string
    duration_seconds?: number
    allowed_duration_seconds: number
    lap_status: LapStatus
    charge?: LapCharge
    created_at: string
}

// ────────────────────────────────────────────────────────────
// Fines
// ────────────────────────────────────────────────────────────

export type FineStatus = 'PENDING' | 'PAID' | 'VOIDED' | 'APPEALED'
export type FineSeverity = 'WARNING' | 'MINOR' | 'MAJOR'
export type FineTypeCode = 'OVERTAKING' | 'LAP_TIME' | 'PROLONGED_STOP' | 'SPEEDING'

export interface FineType {
    id: string
    code: FineTypeCode
    name: string
    default_amount: number
    severity: FineSeverity
}

export interface Fine {
    id: string
    vehicle_id: string
    fine_type: FineType
    lap_id?: string
    alarm_incident_id?: string | null
    amount: number
    fine_status: FineStatus
    latitude: number
    longitude: number
    occurred_at: string
    notes?: string
    created_at: string
}

// ────────────────────────────────────────────────────────────
// WebSocket payloads
// ────────────────────────────────────────────────────────────

export interface MicroPositionEvent {
    vehicle_id: string
    route_id: string
    pin_number: string
    latitude: number
    longitude: number
    speed_kmh: number
    lap_number?: number
    lap_status?: LapStatus
    event_time: string
}

export interface LapCompletedPublicEvent {
    vehicle_id: string
    pin_number: string
    lap: Lap
}

export interface MicroNotificationEvent {
    id: string
    type: 'FINE_GENERATED'
    title: string
    message: string
    data: string
    read: boolean
    created_at: string
}

export type MicroPublicSocketMessage =
    | { event: 'MICRO_POSITION'; data: MicroPositionEvent }
    | { event: 'LAP_COMPLETED'; data: LapCompletedPublicEvent }

export type MicroPrivateSocketMessage =
    | { event: 'NOTIFICATION'; data: MicroNotificationEvent }
    | { event: 'LAP_COMPLETED'; data: Lap }
