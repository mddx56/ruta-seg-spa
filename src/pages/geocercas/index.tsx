import { useEffect, useState } from 'react';
import { Layout, LayoutBody, LayoutHeader } from '@/components/custom/layout';
import { Button } from '@/components/custom/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GeocercaModal } from './components/geocerca-modal';
import { geocercaService, Geocerca } from '@/services/geocerca-service';
import { Plus, Map as MapIcon, Edit, Trash } from 'lucide-react';

export default function GeocercasPage() {
    const [geocercas, setGeocercas] = useState<Geocerca[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedGeocerca, setSelectedGeocerca] = useState<Geocerca | undefined>(undefined);
    const [loading, setLoading] = useState(true);

    const fetchGeocercas = async () => {
        setLoading(true);
        try {
            const data = await geocercaService.getAll();
            setGeocercas(data);
        } catch (error) {
            console.error('Failed to fetch geocercas', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchGeocercas();
    }, []);

    const handleCreate = async (data: any) => {
        try {
            await geocercaService.create(data);
            fetchGeocercas();
        } catch (error) {
            console.error('Failed to create geocerca', error);
        }
    };

    const handleUpdate = async (data: any) => {
        if (!selectedGeocerca) return;
        try {
            await geocercaService.update(selectedGeocerca.id, data);
            fetchGeocercas();
        } catch (error) {
            console.error('Failed to update geocerca', error);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('¿Está seguro de eliminar esta geocerca?')) return;
        try {
            await geocercaService.delete(id);
            fetchGeocercas();
        } catch (error) {
            console.error('Failed to delete geocerca', error);
        }
    };

    const openCreateModal = () => {
        setSelectedGeocerca(undefined);
        setIsModalOpen(true);
    };

    const openEditModal = (geocerca: Geocerca) => {
        setSelectedGeocerca(geocerca);
        setIsModalOpen(true);
    };

    return (
        <Layout>
            <LayoutHeader>
                <div className="flex w-full items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Geocercas</h1>
                        <p className="text-muted-foreground">
                            Gestione las zonas geográficas y sus alertas.
                        </p>
                    </div>
                    <Button onClick={openCreateModal}>
                        <Plus className="mr-2 h-4 w-4" />
                        Nueva Geocerca
                    </Button>
                </div>
            </LayoutHeader>

            <LayoutBody className="space-y-4">
                {loading ? (
                    <div className="text-center py-10">Cargando...</div>
                ) : geocercas.length === 0 ? (
                    <div className="text-center py-10 text-muted-foreground">
                        No hay geocercas creadas.
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {geocercas.map((geocerca) => (
                            <Card key={geocerca.id}>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">
                                        {geocerca.name}
                                    </CardTitle>
                                    <MapIcon className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-xs text-muted-foreground mb-4">
                                        {geocerca.description || 'Sin descripción'}
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs bg-secondary px-2 py-1 rounded-md">
                                            {geocerca.type}
                                        </span>
                                        <div className="flex gap-2">
                                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditModal(geocerca)}>
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(geocerca.id)}>
                                                <Trash className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}

                <GeocercaModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSubmit={selectedGeocerca ? handleUpdate : handleCreate}
                    initialData={selectedGeocerca}
                    key={selectedGeocerca?.id || 'new'} // Force re-render on change
                />
            </LayoutBody>
        </Layout>
    );
}
