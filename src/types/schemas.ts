import z from 'zod';

// Vehicle Type Schemas
export const typeVehicleSchema = z.object({
    name: z
        .string()
        .min(4, {
            message: 'Nombre debe tener al menos 4 caracteres.',
        })
        .max(20, {
            message: 'Nombre no puede exceder 20 caracteres.',
        }),
    code: z.string().max(8, { message: 'Código no puede exceder 8 caracteres.' }).optional(),
})

export type TypeVehicleFormValues = z.infer<typeof typeVehicleSchema>

export type TypeVehicle = {
    id: string;
    name: string;
    code?: string;
}

export type VehicleTypeListResponse = {
    status: boolean;
    message: string;
    data: TypeVehicle[];
}

// User Schemas

export const userSchema = z.object({
    name: z.string().min(2, { message: 'Nombre es requerido. minimo 2 caracteres.' }),
    email: z.string().email({ message: 'Email es requerido.' }),
    username: z
        .string()
        .min(6, { message: 'Nombre usuario es requerido. minimo 6 caracteres.' })
        .max(12, { message: 'Nombre usuario no puede exceder 12 caracteres.' })
        .regex(/^[A-Za-z0-9]+$/, { message: 'Nombre usuario solo puede contener letras y números (sin espacios).' }),
    telp_number: z
        .string()
        .min(5, { message: 'Telefono es requerido. minimo 5 caracteres.' })
        .regex(/^\d{1,8}$/, { message: 'Teléfono: solo números (máx 8).' }),
    role: z.string().min(2, { message: 'Role es requerido. minimo 2 caracteres.' }),
    image_url: z.string().optional(),
    password: z.string().min(4, { message: 'Contraseña debe tener al menos 4 caracteres.' }).optional(),
})

export type UserFormValues = z.infer<typeof userSchema>

export interface User {
    id: string;
    name: string;
    username: string;
    email: string;
    telp_number: string;
    role: string;
    role_literal?: string;
    image_url: string;
    is_verified: boolean;
    is_blocked?: boolean;
    status?: boolean;
}

export interface UserResponse {
    status: boolean;
    message: string;
    data: User;
}

export interface UserListResponse {
    code: number;
    status: string;
    message: string;
    data: User[];
    pagination: {
        page: number;
        per_page: number;
        max_page: number;
        total: number;
    };
}



export const deviceSchema = z.object({
    imei: z.string().regex(/^\d+$/, { message: 'El IMEI solo debe contener números.' }).min(15, { message: 'IMEI debe tener al menos 15 caracteres.' }).max(20, { message: 'IMEI no puede exceder 20 caracteres.' }),
    model: z.string().optional(),
    protocol: z.string().optional(),
    sim_phone_number: z.string().regex(/^\d+$/, { message: 'Solo se permiten números.' }).max(8, { message: 'Máximo 8 dígitos.' }).optional().or(z.literal('')),
    cod_sim: z.string().regex(/^\d*$/, { message: 'Solo se permiten números.' }).max(30, { message: 'Máximo 30 dígitos.' }).optional(),
    sim_provider: z.string().optional(),
    apn_conf: z.string().optional(),
    firmware_version: z.string().optional(),
    remote_ip: z.string().optional(),
})

export type DeviceFormValues = z.infer<typeof deviceSchema>

export interface Device {
    imei: string;
    model: string;
    protocol?: string;
    sim_phone_number?: string;
    cod_sim?: string;
    sim_provider?: string;
    apn_conf?: string;
    firmware_version?: string;
    remote_ip?: string;
    status?: boolean; // Keep status if implied or likely existing in other contexts, though not in example. User said "valida los datos que no tenga", so I will keep status as optional just in case.
    created_at: string;
    updated_at: string;
}



export interface DeviceListResponse {
    status: boolean;
    message: string;
    data: Device[];
}

// Device Installation Schemas

export const deviceInstallationSchema = z.object({
    imei: z.string().min(1, { message: 'IMEI es requerido.' }),
    vehicle_id: z.string().min(1, { message: 'Vehículo es requerido.' }),
    install_reason: z.string().min(4, { message: 'Razón de instalación debe tener al menos 4 caracteres.' }).max(50, { message: 'Razón de instalación no puede exceder 50 caracteres.' }),
})

export const deviceUninstallSchema = z.object({
    removal_reason: z.string().min(4, { message: 'Razón de desinstalación debe tener al menos 4 caracteres.' }).max(50, { message: 'Razón de desinstalación no puede exceder 50 caracteres.' }),
})

export type DeviceInstallationFormValues = z.infer<typeof deviceInstallationSchema>
export type DeviceUninstallFormValues = z.infer<typeof deviceUninstallSchema>

export interface DeviceInstallation {
    installation_id: string;
    imei: string;
    chasis: string | null;
    installed_at: string;
    removed_at?: string;
    install_reason?: string;
    removal_reason?: string;
    status: boolean;
    created_at: string;
    updated_at: string;
    created_by: {
        id: string;
        nombre: string;
    };
    vehicle: {
        id: string;
        placa: string;
        description: string;
        year: number;
        chasis?: string | null;
        user_id: string;
        model_id: string;
        km_liter?: number;
        color?: string;
        created_at: string;
        updated_at: string;
        status: boolean;
    };
}

export interface DeviceInstallationListResponse {
    code: number;
    status: string;
    message: string;
    data: DeviceInstallation[];
    pagination: {
        page: number;
        per_page: number;
        max_page: number;
        total: number;
    };
}

// Device Full Detail Response (IMEI Full)
export interface DeviceFullInfo extends Device {
    active_vehicle?: {
        id: string;
        placa: string;
        description: string;
        year: number;
        km_liter: number;
        chasis: string | null;
        color?: string;
        user: {
            id: string;
            name: string;
            email: string;
        };
        model: {
            id: string;
            name: string;
            make: {
                id: string;
                name: string;
            };
        };
        created_at: string;
        updated_at: string;
        status: boolean;
    };
    status: boolean;
}

export interface DeviceFullResponse {
    status: boolean;
    message: string;
    data: {
        device: DeviceFullInfo;
        installations: Array<{
            installation_id: string;
            installed_at: string;
            removed_at?: string;
            install_reason: string;
            removal_reason?: string;
            vehicle: any; // We can be more specific later if needed, but the focus was on the response wrapper.
        }>;
        available_for_installation: boolean;
    };
}

// Bulk / Export types

export interface BulkDeviceItem {
    imei: string;
    cod_sim: string;
    sim_phone_number?: string;
    sim_provider?: string;
}

export interface DeviceExportItem {
    imei: string;
    cod_sim: string;
    sim_phone_number: string;
    sim_provider: string;
    status: string;
}

export interface DeviceExportResponse {
    status: boolean;
    message: string;
    data: DeviceExportItem[];
}

export interface BulkResultItem {
    row: number;
    imei: string;
    cod_sim: string;
    success: boolean;
    errors?: string[];
}

export interface BulkOperationResponse {
    status: boolean;
    data: {
        total_received: number;
        total_success: number;
        total_failed: number;
        results: BulkResultItem[];
    };
}
