import { useState } from "react";

import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { OTHER_REASON } from "../lib/reasons";

interface ReasonFieldProps {
    value: string;
    onChange: (value: string) => void;
    options: readonly string[];
    placeholder: string;
    disabled?: boolean;
}

/** El motivo sale de una lista cerrada; solo "Otro motivo" deja escribir texto libre. */
export function ReasonField({ value, onChange, options, placeholder, disabled }: ReasonFieldProps) {
    const [otherChosen, setOtherChosen] = useState(false);
    const isOther = otherChosen || (value !== "" && !options.includes(value));

    const select = (next: string) => {
        setOtherChosen(next === OTHER_REASON);
        onChange(next === OTHER_REASON ? "" : next);
    };

    return (
        <div className="space-y-2">
            <Select value={isOther ? OTHER_REASON : value} onValueChange={select} disabled={disabled}>
                <SelectTrigger className="h-10">
                    <SelectValue placeholder={placeholder} />
                </SelectTrigger>
                <SelectContent>
                    {[...options, OTHER_REASON].map((option) => (
                        <SelectItem key={option} value={option}>
                            {option}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            {isOther && (
                <Input
                    autoFocus
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    maxLength={50}
                    disabled={disabled}
                    placeholder="Describe el motivo"
                    aria-label="Describe el motivo"
                />
            )}
        </div>
    );
}
