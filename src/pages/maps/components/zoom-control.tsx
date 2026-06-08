import { useMap } from 'react-leaflet';
import { Button } from '@/components/ui/button';
import { Plus, Minus } from 'lucide-react';

export function ZoomControl() {
    const map = useMap();

    const handleZoomIn = (e: React.MouseEvent) => {
        e.stopPropagation();
        map.zoomIn();
    };

    const handleZoomOut = (e: React.MouseEvent) => {
        e.stopPropagation();
        map.zoomOut();
    };

    return (
        <div className="absolute bottom-8 right-4 flex flex-col gap-2 z-[1000]">
            <Button
                variant="secondary"
                size="icon"
                className="h-10 w-10 rounded-full shadow-md bg-background/90 backdrop-blur hover:bg-background"
                onClick={handleZoomIn}
                aria-label="Zoom in"
            >
                <Plus className="h-5 w-5" />
            </Button>
            <Button
                variant="secondary"
                size="icon"
                className="h-10 w-10 rounded-full shadow-md bg-background/90 backdrop-blur hover:bg-background"
                onClick={handleZoomOut}
                aria-label="Zoom out"
            >
                <Minus className="h-5 w-5" />
            </Button>
        </div>
    );
}
