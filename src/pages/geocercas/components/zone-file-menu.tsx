import { Download, FileUp, FolderSync } from 'lucide-react'
import { useRef } from 'react'
import { toast } from 'react-hot-toast'

import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { ACCEPTED_ZONE_FILES, parseZoneFile, type ImportedZone } from '@/lib/geofence-import'
import { downloadKml, geofencesKml } from '@/lib/kml-export'
import type { Geofence } from '@/types/geofence'

interface ZoneFileMenuProps {
    geofences: Geofence[]
    onZonesRead: (zones: ImportedZone[]) => void
}

/** Importar zonas desde KML/GeoJSON (Google My Maps, Google Earth) y llevarse las geocercas como KML. */
export function ZoneFileMenu({ geofences, onZonesRead }: ZoneFileMenuProps) {
    const fileInput = useRef<HTMLInputElement>(null)

    const readFile = async (file: File) => {
        try {
            const zones = parseZoneFile(file.name, await file.text())
            if (zones.length === 0) {
                toast.error('No encontramos polígonos en ese archivo. Solo se importan áreas, no puntos ni líneas.')
                return
            }
            onZonesRead(zones)
        } catch {
            toast.error('No pudimos leer el archivo. Usa un KML o GeoJSON válido.')
        }
    }

    return (
        <>
            <input
                ref={fileInput}
                type="file"
                accept={ACCEPTED_ZONE_FILES}
                className="hidden"
                onChange={(event) => {
                    const file = event.target.files?.[0]
                    event.target.value = ''
                    if (file) void readFile(file)
                }}
            />
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button type="button" variant="outline" className="gap-2">
                        <FolderSync className="h-4 w-4" />
                        Importar / exportar
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem onSelect={() => fileInput.current?.click()}>
                        <FileUp className="mr-2 h-4 w-4" />
                        Importar KML o GeoJSON
                    </DropdownMenuItem>
                    <DropdownMenuItem disabled={geofences.length === 0} onSelect={() => downloadKml(geofencesKml(geofences))}>
                        <Download className="mr-2 h-4 w-4" />
                        Exportar a KML
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </>
    )
}
