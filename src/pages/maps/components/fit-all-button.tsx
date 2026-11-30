import { Maximize2 } from 'lucide-react';
import { useMapInstance } from '@/components/map/base-map';
import { Button } from '@/components/ui/button';
import type { CategorizedDevice } from '@/types/categorized-device';
import { fitToDevices } from './fleet-layers';

interface FitAllButtonProps {
  devices: CategorizedDevice[];
}

export function FitAllButton({ devices }: FitAllButtonProps) {
  const map = useMapInstance();

  return (
    <Button
      variant="secondary"
      className="absolute bottom-8 right-20 z-[1000] h-10 gap-2 rounded-full bg-background/90 px-4 shadow-md backdrop-blur hover:bg-background"
      onClick={() => map && fitToDevices(map, devices)}
    >
      <Maximize2 className="h-4 w-4" />
      Ver todos
    </Button>
  );
}
