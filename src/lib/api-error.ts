import type { FieldValues, Path, UseFormSetError } from "react-hook-form";

import { ApiError } from "@/services/api-client";

const FALLBACK = "Algo salió mal. Inténtalo de nuevo.";

/** Texto que la API ya devuelve en español claro; si no hay, uno genérico. */
export function getErrorMessage(error: unknown, fallback: string = FALLBACK): string {
    if (error instanceof ApiError) return error.message;
    const data = (error as { response?: { data?: { error?: string; message?: string } } })?.response?.data;
    return data?.error || data?.message || fallback;
}

/**
 * Marca en el campo el error que la API devolvió para un campo concreto.
 * Devuelve false si el mensaje no corresponde a ninguno de los campos indicados.
 */
export function applyFieldError<T extends FieldValues>(
    setError: UseFormSetError<T>,
    error: unknown,
    fields: Array<{ name: Path<T>; pattern: RegExp }>,
): boolean {
    const message = getErrorMessage(error, "");
    const field = fields.find(({ pattern }) => pattern.test(message));
    if (!field) return false;
    setError(field.name, { type: "server", message });
    return true;
}
