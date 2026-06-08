import z from 'zod';

export const modelSchema = z.object({
    name: z.string().min(4, {
        message: 'Nombre debe tener al menos 4 caracteres.',
    }).max(20, {
        message: 'Nombre no puede exceder 20 caracteres.',
    }),
    make_id: z.string().min(1, {
        message: 'Marca es requerida.',
    }),
    vehicle_type_id: z.string().min(1, {
        message: 'Tipo de vehículo es requerido.',
    }),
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

export interface Model {
    id: string;
    name: string;
    vehicle_type: VehicleType;
    make: Make;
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
