import { Button } from '@/components/custom/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Download, Loader2 } from 'lucide-react'

interface DeviceExportModalProps {
    isOpen: boolean
    onClose: () => void
    onExport: (exportAll: boolean) => void
    exporting: boolean
}

export function DeviceExportModal({ isOpen, onClose, onExport, exporting }: DeviceExportModalProps) {
    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && !exporting && onClose()}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Exportar Dispositivos</DialogTitle>
                    <DialogDescription>
                        Exel con listado de dispositivos.
                    </DialogDescription>
                </DialogHeader>
                <div className="flex flex-col gap-3 py-4">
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
            </DialogContent>
        </Dialog>
    )
}
