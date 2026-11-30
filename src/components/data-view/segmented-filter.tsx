import { cn } from "@/lib/utils";

interface SegmentedFilterProps<T extends string> {
    label: string;
    options: ReadonlyArray<{ value: T; label: string }>;
    value: T;
    onChange: (value: T) => void;
}

export function SegmentedFilter<T extends string>({ label, options, value, onChange }: SegmentedFilterProps<T>) {
    return (
        <div className="inline-flex rounded-md border p-0.5" role="group" aria-label={label}>
            {options.map((option) => {
                const active = option.value === value;
                return (
                    <button
                        key={option.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onChange(option.value)}
                        className={cn(
                            "rounded px-3 py-1.5 text-sm transition-colors",
                            active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted",
                        )}
                    >
                        {option.label}
                    </button>
                );
            })}
        </div>
    );
}
