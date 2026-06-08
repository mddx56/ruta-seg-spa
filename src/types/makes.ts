import z from 'zod';

export const makeSchema = z.object({
    name: z
        .string()
        .min(4, {
            message: 'Nombre debe tener al menos 4 caracteres.',
        })
        .max(50, {
            message: 'Nombre no puede exceder 50 caracteres.',
        })
})

export type MakeFormValues = z.infer<typeof makeSchema>

export type Make = {
    id: string;
    name: string;
}

export type MakeListResponse = {
    status: boolean;
    message: string;
    data: Make[];
}
