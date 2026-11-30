import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useDebouncedCallback } from "use-debounce";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const DEFAULT_DELAY_MS = 400;

interface SearchInputProps {
    /** Valor que viene de la URL; el texto escrito se envía recién tras la pausa. */
    value: string;
    onSearch: (value: string) => void;
    placeholder: string;
    label: string;
    delay?: number;
    className?: string;
    /** Sin borde ni fondo: para usarlo dentro de una barra de herramientas. */
    bare?: boolean;
}

export function SearchInput({ value, onSearch, placeholder, label, delay = DEFAULT_DELAY_MS, className, bare }: SearchInputProps) {
    const [text, setText] = useState(value);
    const push = useDebouncedCallback((next: string) => onSearch(next.trim()), delay);

    useEffect(() => {
        setText((current) => (current.trim() === value ? current : value));
    }, [value]);

    return (
        <div className={cn("relative flex-1", !bare && "min-w-[240px] md:max-w-md", className)}>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
                value={text}
                onChange={(event) => {
                    setText(event.target.value);
                    push(event.target.value);
                }}
                placeholder={placeholder}
                className={cn("pl-9", bare && "h-10 border-0 bg-transparent shadow-none focus-visible:ring-0")}
                aria-label={label}
            />
        </div>
    );
}
