export const STRENGTH_LEVELS = [
    { label: "Muy débil", bar: "bg-red-500" },
    { label: "Débil", bar: "bg-orange-500" },
    { label: "Aceptable", bar: "bg-amber-500" },
    { label: "Buena", bar: "bg-lime-500" },
    { label: "Fuerte", bar: "bg-green-500" },
] as const;

/** Puntaje de 0 a 4 según largo y variedad de caracteres. */
export function passwordScore(password: string): number {
    if (!password) return 0;
    const variety = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((pattern) => pattern.test(password)).length;
    const lengthPoints = password.length >= 10 ? 2 : password.length >= 6 ? 1 : 0;
    return Math.min(4, Math.max(0, lengthPoints + variety - 1));
}
