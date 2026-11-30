import { STRENGTH_LEVELS, passwordScore } from "@/lib/password-strength";
import { cn } from "@/lib/utils";

export function PasswordStrength({ password }: { password: string }) {
    if (!password) return null;
    const score = passwordScore(password);
    const level = STRENGTH_LEVELS[score];

    return (
        <div className="space-y-1" aria-live="polite">
            <div className="flex gap-1">
                {STRENGTH_LEVELS.slice(1).map((_, index) => (
                    <span key={index} className={cn("h-1.5 flex-1 rounded-full bg-muted transition-colors", index < score && level.bar)} />
                ))}
            </div>
            <p className="text-xs text-muted-foreground">Seguridad: {level.label}</p>
        </div>
    );
}
