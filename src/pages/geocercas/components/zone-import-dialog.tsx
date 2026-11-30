import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'react-hot-toast'

import { FormDialog } from '@/components/custom/form-dialog'
import { getErrorMessage } from '@/lib/api-error'
import { shapeToInput } from '@/lib/geofence-shape'
import { MAX_IMPORT_ZONES, type ImportedZone } from '@/lib/geofence-import'
import { createGeofence } from '@/services/geofence-service'
import { DEFAULT_GEOFENCE_COLOR } from '@/types/geofence'

interface ZoneImportDialogProps {
    zones: ImportedZone[] | null
    onClose: () => void
    onImported: () => void
}

interface ImportReport {
    created: number
    failures: { name: string; reason: string }[]
}

async function importZones(zones: ImportedZone[]): Promise<ImportReport> {
    const report: ImportReport = { created: 0, failures: [] }
    for (const zone of zones) {
        try {
            await createGeofence({
                name: zone.name.slice(0, 120),
                color: DEFAULT_GEOFENCE_COLOR,
                ...shapeToInput({ type: 'POLYGON', ring: zone.ring }),
            })
            report.created += 1
        } catch (error) {
            report.failures.push({ name: zone.name, reason: getErrorMessage(error) })
        }
    }
    return report
}

/** Muestra lo que trae el archivo y crea las geocercas una por una; las que fallan se listan con su motivo. */
export function ZoneImportDialog({ zones, onClose, onImported }: ZoneImportDialogProps) {
    const [report, setReport] = useState<ImportReport | null>(null)
    const importation = useMutation({
        mutationFn: importZones,
        onSuccess: (result) => {
            setReport(result)
            if (result.created > 0) {
                onImported()
                toast.success(`${result.created} geocerca(s) importada(s).`)
            }
        },
    })

    const close = () => {
        setReport(null)
        importation.reset()
        onClose()
    }

    const visible = (zones ?? []).slice(0, MAX_IMPORT_ZONES)
    const omitted = (zones?.length ?? 0) - visible.length

    return (
        <FormDialog
            isOpen={zones !== null}
            onClose={close}
            title="Importar geocercas"
            description="Cada polígono del archivo se crea como una geocerca."
            size="md"
            onConfirm={report ? close : () => importation.mutate(visible)}
            confirmLabel={report ? 'Listo' : `Importar ${visible.length}`}
            loading={importation.isPending}
        >
            {report ? (
                <div className="space-y-3 text-sm">
                    <p>
                        Se crearon <strong>{report.created}</strong> de {visible.length} geocercas.
                    </p>
                    {report.failures.length > 0 && (
                        <ul className="space-y-1 rounded-md border border-destructive/40 p-3 text-destructive">
                            {report.failures.map((failure) => (
                                <li key={failure.name}>
                                    <strong>{failure.name}:</strong> {failure.reason}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            ) : (
                <div className="space-y-3">
                    <ul className="max-h-64 divide-y overflow-y-auto rounded-md border text-sm">
                        {visible.map((zone, index) => (
                            <li key={`${zone.name}-${index}`} className="flex justify-between gap-3 px-3 py-2">
                                <span className="truncate font-medium">{zone.name}</span>
                                <span className="shrink-0 text-muted-foreground">{zone.ring.length} vértices</span>
                            </li>
                        ))}
                    </ul>
                    {omitted > 0 && (
                        <p className="text-sm text-muted-foreground">
                            Solo se importan las primeras {MAX_IMPORT_ZONES}; el archivo trae {omitted} más.
                        </p>
                    )}
                </div>
            )}
        </FormDialog>
    )
}
