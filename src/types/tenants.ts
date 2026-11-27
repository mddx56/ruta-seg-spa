import z from 'zod';

export type VehicleRules = {
  plate_required?: boolean;
  chassis_required?: boolean;
};

export type AuthRules = {
  google_login?: boolean;
};

export type TenantBranding = {
  app_name?: string;
  logo_url?: string;
  primary_color?: string;
  secondary_color?: string;
};

export type TenantSettings = {
  vehicle?: VehicleRules;
  auth?: AuthRules;
  branding?: TenantBranding;
};

export type Tenant = {
  id: string;
  slug: string;
  name: string;
  domains: string[];
  status: boolean;
  has_notifications_api_key: boolean;
  settings: TenantSettings;
};

export type PublicTenant = {
  slug: string;
  name: string;
  settings: TenantSettings;
};

// Mismos defaults que la API cuando la clave falta en settings.
export function isPlateRequired(settings?: TenantSettings): boolean {
  return settings?.vehicle?.plate_required ?? true;
}

export function isChassisRequired(settings?: TenantSettings): boolean {
  return settings?.vehicle?.chassis_required ?? false;
}

export function isGoogleLoginEnabled(settings?: TenantSettings): boolean {
  return settings?.auth?.google_login ?? false;
}

const hexColor = z
  .string()
  .regex(/^(#[0-9a-fA-F]{6})?$/, { message: 'Color en formato #RRGGBB.' })
  .optional()
  .default('');

export const tenantSchema = z.object({
  slug: z
    .string()
    .min(2, { message: 'Mínimo 2 caracteres.' })
    .max(50, { message: 'Máximo 50 caracteres.' })
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, { message: 'Solo minúsculas, números y guiones.' }),
  name: z.string().min(2, { message: 'Nombre es requerido.' }).max(100),
  domains: z.string().optional().default(''),
  notifications_api_key: z.string().optional().default(''),
  plate_required: z.boolean().default(true),
  chassis_required: z.boolean().default(false),
  google_login: z.boolean().default(false),
  app_name: z.string().max(100).optional().default(''),
  logo_url: z.string().url({ message: 'URL inválida.' }).or(z.literal('')).optional().default(''),
  primary_color: hexColor,
  secondary_color: hexColor,
});

export type TenantFormValues = z.infer<typeof tenantSchema>;

export type TenantPayload = {
  slug?: string;
  name: string;
  domains: string[];
  notifications_api_key?: string;
  settings: TenantSettings;
};
