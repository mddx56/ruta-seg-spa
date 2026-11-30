export interface AlarmEvent {
    id: string
    type_code: string
    type_name: string
    level: 'info' | 'warning' | 'critical' | ''
    rule_id?: string
    rule_name?: string
    imei: string
    vehicle_id?: string
    placa?: string
    latitude: number
    longitude: number
    speed: number
    occurred_at: string
    data?: Record<string, string>
    notified: boolean
    is_resolved: boolean
    resolved_at?: string
    notes?: string
}

export interface AlarmEventPage {
    items: AlarmEvent[]
    total: number
    page: number
    per_page: number
}

export interface AlarmEventFilter {
    type_code?: string
    resolved?: boolean
    from?: string
    to?: string
    per_page?: number
}
