export type GeocercaCoordinates = string | { lat: number; lng: number } | GeoJSON.Position | GeoJSON.Position[] | GeoJSON.Position[][];

export interface Geocerca {
    id: string;
    name: string;
    description?: string;
    type: 'Polygon' | 'Circle' | 'Rectangle' | 'LineString';
    coordinates: GeocercaCoordinates;
    radius?: number; // For circles
    alarmIds: string[];
    deviceIds: string[];
    createdAt: string;
}

export interface CreateGeocercaDto extends Omit<Geocerca, 'id' | 'createdAt'> { }

// Mock data
let geocercas: Geocerca[] = [
    {
        id: '1',
        name: 'Zona Norte',
        type: 'Circle',
        coordinates: { lat: -17.76, lng: -63.18 },
        radius: 500,
        alarmIds: ['1'],
        deviceIds: ['1'],
        createdAt: new Date().toISOString()
    }
];

export const geocercaService = {
    getAll: async (): Promise<Geocerca[]> => {
        await new Promise(resolve => setTimeout(resolve, 500));
        return [...geocercas];
    },

    create: async (data: CreateGeocercaDto): Promise<Geocerca> => {
        await new Promise(resolve => setTimeout(resolve, 500));
        const newGeocerca: Geocerca = {
            ...data,
            id: Math.random().toString(36).substr(2, 9),
            createdAt: new Date().toISOString()
        };
        geocercas.push(newGeocerca);
        return newGeocerca;
    },

    update: async (id: string, data: Partial<CreateGeocercaDto>): Promise<Geocerca> => {
        await new Promise(resolve => setTimeout(resolve, 500));
        const index = geocercas.findIndex(g => g.id === id);
        if (index === -1) throw new Error('Geocerca not found');

        geocercas[index] = { ...geocercas[index], ...data };
        return geocercas[index];
    },

    delete: async (id: string): Promise<void> => {
        await new Promise(resolve => setTimeout(resolve, 500));
        geocercas = geocercas.filter(g => g.id !== id);
    }
};
