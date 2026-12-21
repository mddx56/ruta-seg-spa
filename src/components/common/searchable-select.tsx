import { useMemo, useState, type ReactNode } from "react";
import Fuse from "fuse.js";
import { Check, ChevronsUpDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export interface SearchableOption {
    value: string;
    label: string;
    description?: string;
    icon?: ReactNode;
}

interface SearchableSelectProps {
    options: SearchableOption[];
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    searchPlaceholder?: string;
    emptyText?: string;
    disabled?: boolean;
    className?: string;
}

const MAX_VISIBLE = 50;

export function SearchableSelect({
    options,
    value,
    onChange,
    placeholder,
    searchPlaceholder = "Buscar…",
    emptyText = "Sin resultados.",
    disabled,
    className,
}: SearchableSelectProps) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");

    const fuse = useMemo(
        () => new Fuse(options, { keys: ["label", "description"], threshold: 0.35, ignoreLocation: true }),
        [options],
    );

    const visible = useMemo(() => {
        const term = query.trim();
        const list = term ? fuse.search(term).map((result) => result.item) : options;
        return list.slice(0, MAX_VISIBLE);
    }, [fuse, options, query]);

    const selected = options.find((option) => option.value === value);

    return (
        <Popover open={open} onOpenChange={setOpen} modal>
            <PopoverTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    disabled={disabled}
                    className={cn("h-10 w-full justify-between px-3 font-normal", !selected && "text-muted-foreground", className)}
                >
                    <span className="flex min-w-0 items-center gap-2">
                        {selected?.icon}
                        <span className="truncate">{selected?.label ?? placeholder}</span>
                    </span>
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="z-[99999] w-[--radix-popover-trigger-width] p-0" align="start">
                <Command shouldFilter={false}>
                    <CommandInput placeholder={searchPlaceholder} value={query} onValueChange={setQuery} />
                    <CommandList>
                        <CommandEmpty>{emptyText}</CommandEmpty>
                        {visible.map((option) => (
                            <CommandItem
                                key={option.value}
                                value={option.value}
                                onSelect={() => {
                                    onChange(option.value);
                                    setOpen(false);
                                    setQuery("");
                                }}
                            >
                                <Check className={cn("mr-2 h-4 w-4", option.value === value ? "opacity-100" : "opacity-0")} />
                                {option.icon && <span className="mr-2 flex shrink-0">{option.icon}</span>}
                                <div className="flex min-w-0 flex-col">
                                    <span className="truncate">{option.label}</span>
                                    {option.description && (
                                        <span className="truncate text-xs text-muted-foreground">{option.description}</span>
                                    )}
                                </div>
                            </CommandItem>
                        ))}
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
