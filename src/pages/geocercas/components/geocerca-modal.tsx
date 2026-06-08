import { useState, useEffect, useMemo } from 'react';
import { useForm, Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/custom/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { GeocercaMap } from './geocerca-map';
import { geocercaSchema, GeocercaFormValues } from '../data/schema';
import { Geocerca } from '@/services/geocerca-service';

interface GeocercaModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: GeocercaFormValues) => void;
    initialData?: Geocerca;
}

export function GeocercaModal({ isOpen, onClose, onSubmit, initialData }: GeocercaModalProps) {
    const [radius, setRadius] = useState<number | undefined>(undefined);

    // Parse initial coordinates - memoized to avoid recreating on every render
    const initialCoordinates = useMemo(() => {
        if (!initialData?.coordinates) return '';
        if (typeof initialData.coordinates === 'string') {
            return initialData.coordinates;
        }
        return JSON.stringify(initialData.coordinates);
    }, [initialData?.coordinates]);

    const form = useForm<GeocercaFormValues>({
        resolver: zodResolver(geocercaSchema) as Resolver<GeocercaFormValues>,
        defaultValues: {
            name: '',
            description: '',
            type: 'Polygon',
            coordinates: '',
            alarmIds: [],
            deviceIds: [],
            radius: undefined,
        },
    });

    // Reset form when modal opens/closes or initialData changes
    useEffect(() => {
        if (isOpen) {
            form.reset({
                name: initialData?.name || '',
                description: initialData?.description || '',
                type: initialData?.type || 'Polygon',
                coordinates: initialCoordinates,
                alarmIds: initialData?.alarmIds || [],
                deviceIds: initialData?.deviceIds || [],
                radius: initialData?.radius,
            });
            setRadius(initialData?.radius);
        }
    }, [isOpen, initialData, initialCoordinates, form]);

    const handleMapCreated = (e: any) => {
        const features = e.features;
        if (features && features.length > 0) {
            const feature = features[0];
            const type = feature.geometry.type;

            form.setValue('type', type === 'Point' ? 'marker' : type);
            form.setValue('coordinates', JSON.stringify(feature.geometry.coordinates));

            if (feature.properties && feature.properties.isCircle) {
                form.setValue('type', 'Circle');
                const radiusInMeters = feature.properties.radiusInKm * 1000;
                form.setValue('radius', radiusInMeters);
                setRadius(radiusInMeters);
            }
        }
    };

    const handleMapEdited = (e: any) => {
        const features = e.features;
        if (features && features.length > 0) {
            const feature = features[0];
            form.setValue('coordinates', JSON.stringify(feature.geometry.coordinates));
            if (feature.properties && feature.properties.isCircle) {
                const radiusInMeters = feature.properties.radiusInKm * 1000;
                form.setValue('radius', radiusInMeters);
                setRadius(radiusInMeters);
            }
        }
    };

    const handleMapDeleted = () => {
        form.setValue('coordinates', '');
        form.setValue('type', 'Polygon');
        form.setValue('radius', undefined);
        setRadius(undefined);
    };

    const handleSubmit = (data: GeocercaFormValues) => {
        console.log('Form data:', data);
        onSubmit(data);
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose} >
            <DialogContent className="max-w-4xl w-full h-[90vh] flex flex-col p-0 gap-0 sm:max-w-[90vw] md:max-w-4xl">
                <DialogHeader className="px-6 py-4 border-b">
                    <DialogTitle>{initialData ? 'Editar Geocerca' : 'Nueva Geocerca'}</DialogTitle>
                    <DialogDescription>
                        {initialData ? 'Modifique los detalles de la geocerca existente.' : 'Complete el formulario para crear una nueva geocerca.'}
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-col md:flex-row flex-1 min-h-0 overflow-hidden">
                    {/* Form Side */}
                    <div className="w-full md:w-1/3 overflow-y-auto p-6 border-b md:border-b-0 md:border-r order-2 md:order-1">
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Nombre</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Nombre de la geocerca" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="description"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Descripción</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Descripción opcional" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {/* Hidden fields for coordinates, type, and radius */}
                                <FormField
                                    control={form.control}
                                    name="coordinates"
                                    render={({ field }) => (
                                        <input type="hidden" {...field} />
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="type"
                                    render={({ field }) => (
                                        <input type="hidden" {...field} />
                                    )}
                                />

                                {/* Mock Selects for Alarms and Devices */}
                                <FormItem>
                                    <FormLabel>Alarmas</FormLabel>
                                    <Select disabled>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Seleccionar alarmas" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="1">Alarma 1</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </FormItem>

                                <FormItem>
                                    <FormLabel>Dispositivos</FormLabel>
                                    <Select disabled>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Seleccionar dispositivos" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="1">Dispositivo 1</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </FormItem>

                                {radius && (
                                    <div className="p-4 bg-muted rounded-md">
                                        <p className="text-sm font-medium">Radio: {Math.round(radius)} metros</p>
                                    </div>
                                )}
                            </form>
                        </Form>
                    </div>

                    {/* Map Side */}
                    <div className="w-full md:w-2/3 h-[300px] md:h-full relative order-1 md:order-2 bg-muted/20">
                        <GeocercaMap
                            onCreated={handleMapCreated}
                            onEdited={handleMapEdited}
                            onDeleted={handleMapDeleted}
                            initialData={initialData?.coordinates}
                        />
                    </div>
                </div>

                <DialogFooter className="px-6 py-4 border-t">
                    <Button variant="outline" onClick={onClose}>Cancelar</Button>
                    <Button onClick={form.handleSubmit(handleSubmit)}>Guardar</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog >
    );
}
