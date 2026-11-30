import { Button } from '@/components/custom/button'
import { FormDialog } from '@/components/custom/form-dialog'
import { Download, Loader2 } from 'lucide-react'

interface DeviceExportModalProps {
    isOpen: boolean
    onClose: () => void
    onExport: (exportAll: boolean) => void
    exporting: boolean
}

export function DeviceExportModal({ isOpen, onClose, onExport, exporting }: DeviceExportModalProps) {
    return (
        <FormDialog
            title="Exportar Dispositivos"
            description="Exel con listado de dispositivos."
            isOpen={isOpen}
            onClose={onClose}
            loading={exporting}
            cancelLabel="Cerrar"
        >
            <div className="flex flex-col gap-3">
                <Button
                    variant="default"
                    onClick={() => onExport(false)}
                    disabled={exporting}
                    className="w-full justify-start bg-green-600 hover:bg-green-700 text-white"
                >
                    {exporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
                    Exportar Solo Activos
                </Button>
                <Button
                    variant="outline"
                    onClick={() => onExport(true)}
                    disabled={exporting}
                    className="w-full justify-start"
                >
                    {exporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
                    Exportar Todos (Incluir Inhabilitados)
                </Button>
            </div>
        </FormDialog>
    )
}
