import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "react-hot-toast";

import { Button } from "@/components/ui/button";

const FEEDBACK_MS = 1500;

export function CopyButton({ value, label }: { value: string; label: string }) {
    const [copied, setCopied] = useState(false);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), FEEDBACK_MS);
        } catch {
            toast.error("No pudimos copiar al portapapeles.");
        }
    };

    return (
        <Button type="button" size="icon" variant="ghost" className="h-7 w-7 shrink-0" aria-label={`Copiar ${label}`} title={`Copiar ${label}`} onClick={copy}>
            {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
        </Button>
    );
}
