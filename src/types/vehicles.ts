import z from 'zod';
import vehicleColors from '@/data/vehicle-colors.json'

export const vehicleSchema = z.object({
    placa: z.string()
        .max(8, { message: 'Placa no puede exceder 8 caracteres.' })
        .regex(/^[A-Z0-9]*$/i, { message: 'Placa solo puede contener letras y números.' })
        .optional()
        .default(''),
    description: z.string()
        .max(200, { message: 'Descripción no puede exceder 200 caracteres.' })
        .optional()
        .nullable(),
    year: z.coerce.number()
        .min(1900, { message: 'Año inválido.' })
        .max(new Date().getFullYear() + 1, { message: 'Año inválido.' }),
    chasis: z.string()
        .min(1, { message: 'Chasis (VIN) es requerido.' })
        .max(20, { message: 'Chasis no puede exceder 20 caracteres.' })
        .regex(/^[A-Z0-9]+$/i, { message: 'Chasis solo puede contener letras y números.' }),
    color: z
        .string()
        .min(1, { message: 'Color es requerido.' })
        .refine((v) => (vehicleColors as string[]).includes(v), {
            message: 'Color inválido.',
        }),
    user_id: z.string().min(1, { message: 'Usuario es requerido.' }),
    model_id: z.string().min(1, { message: 'Modelo es requerido.' }),
    km_liter: z.coerce.number().optional().default(0),
})

export type VehicleFormValues = z.infer<typeof vehicleSchema>

// La API valida igual (vehicle.plate_required del tenant); esto evita el viaje para enterarse.
export function buildVehicleSchema(plateRequired: boolean) {
    if (!plateRequired) return vehicleSchema;
    return vehicleSchema.superRefine((values, ctx) => {
        if (!values.placa?.trim()) {
            ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['placa'], message: 'Placa es requerida.' });
        }
    });
}

export interface User {
    id: string;
    name: string;
    email: string;
}

export interface Make {
    id: string;
    name: string;
}

export interface Model {
    id: string;
    name: string;
    make: Make;
}


export interface Pagination {
    page: number;
    per_page: number;
    max_page: number;
    total: number;
}

export interface ActiveInstallation {
    installation_id: string;
    device_imei: string;
    installed_at: string;
}

export interface Group {
    id: string;
    name: string;
}

export interface Vehicle {
    id: string;
    placa: string;
    color?: string;
    description: string;
    // Campo real del backend
    chasis: string;
    year: number;
    km_liter: number;
    user: User;
    model: Model;
    created_at: string;
    updated_at: string;
    status: boolean;
    active_installation?: ActiveInstallation;
    group?: Group;
}

export interface VehicleListResponse {
    code: number;
    status: string;
    message: string;
    data: Vehicle[];
    pagination: Pagination;
}

export interface VehicleResponse {
    status: boolean;
    message: string;
    data: Vehicle;
}
