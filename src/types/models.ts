import z from 'zod';

export const modelSchema = z.object({
    name: z.string().min(2, {
        message: 'Nombre debe tener al menos 2 caracteres.',
    }).max(20, {
        message: 'Nombre no puede exceder 20 caracteres.',
    }),
    make_id: z.string().min(1, {
        message: 'Marca es requerida.',
    }),
    vehicle_type_id: z.string().min(1, {
        message: 'Tipo de vehículo es requerido.',
    }),
    subtype_id: z.string().optional(),
    engine_cc: z.number({ message: 'La cilindrada debe ser un número.' })
        .int({ message: 'La cilindrada debe ser un número entero.' })
        .min(1, { message: 'La cilindrada debe ser mayor a 0.' })
        .max(5000, { message: 'La cilindrada no puede ser mayor a 5000.' })
        .optional(),
    color_ids: z.array(z.string()).optional(),
})

export type ModelFormValues = z.infer<typeof modelSchema>

export interface VehicleType {
    id: string;
    type_name: string;
}

export interface Make {
    id: string;
    make_name: string;
}

export interface Subtype {
    id: string;
    name: string;
    vehicle_type_id?: string;
}

export interface Color {
    id: string;
    name: string;
    hex?: string;
}

export interface Model {
    id: string;
    name: string;
    vehicle_type: VehicleType;
    make: Make;
    subtype?: Subtype;
    engine_cc?: number;
    created_at: string;
    status: boolean;
}

export interface ModelListResponse {
    status: boolean;
    message: string;
    data: Model[];
}

export interface ModelResponse {
    status: boolean;
    message: string;
    data: Model;
}
