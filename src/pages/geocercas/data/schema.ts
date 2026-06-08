import { z } from 'zod';

export const geocercaSchema = z.object({
    name: z.string().min(1, { message: 'El nombre es requerido' }),
    description: z.string().default(''),
    type: z.string().default('Polygon'),
    coordinates: z.string().default(''),
    radius: z.number().optional(),
    alarmIds: z.array(z.string()).default([]),
    deviceIds: z.array(z.string()).default([]),
});

export type GeocercaFormValues = z.infer<typeof geocercaSchema>;
