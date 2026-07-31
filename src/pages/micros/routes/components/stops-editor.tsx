import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash } from "lucide-react";
import type { RouteStopFormValues } from "@/types/micro";

interface StopsEditorProps {
    stops: RouteStopFormValues[];
    onChange: (stops: RouteStopFormValues[]) => void;
    disabled?: boolean;
}

export function StopsEditor({ stops, onChange, disabled }: StopsEditorProps) {
    const addStop = () => {
        onChange([
            ...stops,
            { name: "", latitude: 0, longitude: 0, sequence: stops.length + 1 },
        ]);
    };

    const removeStop = (index: number) => {
        const next = stops.filter((_, i) => i !== index);
        onChange(next.map((s, i) => ({ ...s, sequence: i + 1 })));
    };

    const updateStop = (index: number, patch: Partial<RouteStopFormValues>) => {
        onChange(stops.map((s, i) => (i === index ? { ...s, ...patch } : s)));
    };

    return (
        <div className="space-y-2">
            {stops.map((stop, index) => (
                <div key={index} className="grid grid-cols-12 gap-2 items-center">
                    <div className="col-span-1 text-center text-sm text-muted-foreground">
                        {stop.sequence}
                    </div>
                    <Input
                        className="col-span-4"
                        placeholder="Nombre de la parada"
                        disabled={disabled}
                        value={stop.name}
                        onChange={(e) => updateStop(index, { name: e.target.value })}
                    />
                    <Input
                        className="col-span-3"
                        type="number"
                        step="any"
                        placeholder="Latitud"
                        disabled={disabled}
                        value={stop.latitude}
                        onChange={(e) => updateStop(index, { latitude: parseFloat(e.target.value) })}
                    />
                    <Input
                        className="col-span-3"
                        type="number"
                        step="any"
                        placeholder="Longitud"
                        disabled={disabled}
                        value={stop.longitude}
                        onChange={(e) => updateStop(index, { longitude: parseFloat(e.target.value) })}
                    />
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="col-span-1 text-destructive hover:text-destructive"
                        disabled={disabled}
                        onClick={() => removeStop(index)}
                    >
                        <Trash className="h-4 w-4" />
                    </Button>
                </div>
            ))}
            <Button type="button" variant="outline" size="sm" disabled={disabled} onClick={addStop}>
                <Plus className="mr-2 h-4 w-4" /> Agregar Parada
            </Button>
        </div>
    );
}
