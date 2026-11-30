import z from 'zod';
import type { Pagination } from './pagination';
export type { Pagination };

const nextYear = () => new Date().getFullYear() + 1;

export const vehicleSchema = z.object({
    placa: z.string()
        .max(8, { message: 'La placa no puede tener más de 8 caracteres.' })
        .regex(/^[A-Z0-9]*$/i, { message: 'La placa solo puede tener letras y números.' }),
    description: z.string()
        .max(200, { message: 'La descripción no puede tener más de 200 caracteres.' })
        .nullable()
        .optional(),
    year: z.number({ message: 'Escribe el año del vehículo.' })
        .int({ message: 'El año no es válido.' })
        .min(1900, { message: 'El año no es válido.' })
        .refine((year) => year <= nextYear(), { message: 'El año no es válido.' }),
    chasis: z.string()
        .max(20, { message: 'El chasis no puede tener más de 20 caracteres.' })
        .regex(/^[A-Z0-9]*$/i, { message: 'El chasis solo puede tener letras y números.' }),
    color: z.string().min(1, { message: 'Elige un color.' }),
    user_id: z.string().min(1, { message: 'Elige el usuario.' }),
    model_id: z.string().min(1, { message: 'Elige el modelo.' }),
    km_liter: z.number().optional(),
})

export type VehicleFormValues = z.infer<typeof vehicleSchema>

export interface VehicleRules {
    plateRequired: boolean;
    chassisRequired: boolean;
}

// La API valida lo mismo según las reglas del tenant; esto evita el viaje para enterarse.
export function buildVehicleSchema({ plateRequired, chassisRequired }: VehicleRules) {
    return vehicleSchema.superRefine((values, ctx) => {
        if (plateRequired && !values.placa.trim()) {
            ctx.addIssue({ code: 'custom', path: ['placa'], message: 'La placa es obligatoria.' });
        }
        if (chassisRequired && !values.chasis.trim()) {
            ctx.addIssue({ code: 'custom', path: ['chasis'], message: 'El chasis es obligatorio.' });
        }
    });
}

export interface User {
    id: string;
    name: string;
    email: string;
    image_url?: string;
}

export interface Make {
    id: string;
    name: string;
}

export interface VehicleModelInfo {
    id: string;
    name: string;
    make: Make;
    vehicle_type?: { id: string; name: string };
    subtype?: { id: string; name: string };
    engine_cc?: number;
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
    photo_url?: string;
    description: string;
    // Campo real del backend
    chasis: string;
    year: number;
    km_liter: number;
    user: User;
    model: VehicleModelInfo;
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
