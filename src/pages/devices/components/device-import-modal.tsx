import React, { useState, useRef } from 'react'
import { Button } from '@/components/custom/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'

import { ScrollArea } from '@/components/ui/scroll-area'
import { deviceService } from '@/services/device-service'
import { toast } from 'react-hot-toast'
import { motion, AnimatePresence } from 'motion/react'
import {
    Upload,
    FileSpreadsheet,
    CheckCircle2,
    XCircle,
    AlertTriangle,
    ArrowLeft,
    ArrowRight,
    Loader2,
    Download,
    X,
} from 'lucide-react'
import { BulkDeviceItem, BulkResultItem } from '@/types/schemas'
import * as XLSX from 'xlsx'

interface DeviceImportModalProps {
    isOpen: boolean
    onClose: () => void
    onSuccess: () => void
}

type WizardStep = 1 | 2 | 3

export function DeviceImportModal({ isOpen, onClose, onSuccess }: DeviceImportModalProps) {
    const [step, setStep] = useState<WizardStep>(1)
    const [parsedData, setParsedData] = useState<BulkDeviceItem[]>([])
    const [fileName, setFileName] = useState<string>('')
    const [validating, setValidating] = useState(false)
    const [importing, setImporting] = useState(false)
    const [validated, setValidated] = useState(false)
    const [validationResults, setValidationResults] = useState<BulkResultItem[]>([])
    const [importResults, setImportResults] = useState<BulkResultItem[]>([])
    const [totalSuccess, setTotalSuccess] = useState(0)
    const [totalFailed, setTotalFailed] = useState(0)
    const [dragOver, setDragOver] = useState(false)
    const [hasChanges, setHasChanges] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleCellChange = (rowIndex: number, field: keyof BulkDeviceItem, value: string) => {
        setParsedData(prev => {
            const newData = [...prev]
            newData[rowIndex] = { ...newData[rowIndex], [field]: value }
            return newData
        })
        setHasChanges(true)
    }

    const resetState = () => {
        setStep(1)
        setParsedData([])
        setFileName('')
        setValidating(false)
        setImporting(false)
        setValidated(false)
        setValidationResults([])
        setImportResults([])
        setTotalSuccess(0)
        setTotalFailed(0)
        setDragOver(false)
        setHasChanges(false)
    }

    const handleClose = () => {
        resetState()
        onClose()
    }

    const handleFileRead = (file: File) => {
        const validExtensions = ['.xlsx', '.xls', '.csv']
        const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase()
        if (!validExtensions.includes(ext)) {
            toast.error('Solo se permiten archivos .xlsx, .xls o .csv')
            return
        }

        setFileName(file.name)
        setValidated(false)
        setValidationResults([])
        setHasChanges(false)

        const reader = new FileReader()
        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target?.result as ArrayBuffer)
                const workbook = XLSX.read(data, { type: 'array' })
                const sheetName = workbook.SheetNames[0]
                const worksheet = workbook.Sheets[sheetName]
                const jsonData = XLSX.utils.sheet_to_json<any>(worksheet, { defval: '' })

                if (jsonData.length === 0) {
                    toast.error('El archivo está vacío')
                    return
                }

                // Normalize column names (case-insensitive)
                const items: BulkDeviceItem[] = jsonData.map((row: any) => {
                    const normalizedRow: any = {}
                    Object.keys(row).forEach((key) => {
                        normalizedRow[key.toLowerCase().trim()] = String(row[key]).trim()
                    })
                    return {
                        imei: normalizedRow['imei'] || '',
                        cod_sim: normalizedRow['cod_sim'] || '',
                        sim_phone_number: normalizedRow['sim_phone_number'] || undefined,
                        sim_provider: normalizedRow['sim_provider'] || undefined,
                    }
                })

                // Filter out completely empty rows
                const filtered = items.filter((item) => item.imei || item.cod_sim)

                if (filtered.length === 0) {
                    toast.error('No se encontraron datos válidos. Verifique las columnas: imei, cod_sim')
                    return
                }

                setParsedData(filtered)
                toast.success(`${filtered.length} registros leídos. Autovalidando...`, { id: 'import-toast' })
                handleValidate(filtered)
            } catch {
                toast.error('Error al leer el archivo. Verifique el formato.')
            }
        }
        reader.readAsArrayBuffer(file)
    }

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault()
        setDragOver(false)
        const file = e.dataTransfer.files?.[0]
        if (file) handleFileRead(file)
    }

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault()
        setDragOver(true)
    }

    const handleDragLeave = () => setDragOver(false)

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) handleFileRead(file)
        // Reset so the same file can be re-selected
        e.target.value = ''
    }

    async function handleValidate(dataToValidate?: BulkDeviceItem[]): Promise<boolean> {
        const currentData = dataToValidate || parsedData
        if (currentData.length === 0) return false
        try {
            setValidating(true)

            // Filtro local estricto
            const itemsToValidate: BulkDeviceItem[] = []
            const frontendErrors: BulkResultItem[] = []
            const originalIndices: number[] = []

            currentData.forEach((item, index) => {
                const rowNum = index + 1
                const imei = item.imei ? item.imei.toString().trim() : ''
                const codSim = item.cod_sim ? item.cod_sim.toString().trim() : ''

                const errors: string[] = []

                if (!imei || !codSim) {
                    errors.push('Falta el IMEI o Código SIM (son obligatorios)')
                }
                
                if (imei && (imei.length < 15 || imei.length > 20)) {
                    errors.push('El IMEI debe tener entre 15 y 20 dígitos')
                }

                if (errors.length > 0) {
                    frontendErrors.push({
                        row: rowNum,
                        imei,
                        cod_sim: codSim,
                        success: false,
                        errors
                    })
                } else {
                    // Send clean object omitting empty strings
                    const cleanItem: BulkDeviceItem = {
                        imei,
                        cod_sim: codSim
                    }
                    
                    const p = item.sim_phone_number?.toString().trim()
                    const pr = item.sim_provider?.toString().trim()
                    
                    if (p) cleanItem.sim_phone_number = p
                    if (pr) cleanItem.sim_provider = pr

                    itemsToValidate.push(cleanItem)
                    originalIndices.push(rowNum)
                }
            })

            let combinedResults = [...frontendErrors]
            let successCount = 0

            if (itemsToValidate.length > 0) {
                const response = await deviceService.bulkValidate(itemsToValidate)
                const data = response.data
                const backendResults = data.results || []

                // Mapear el `row` retornado del backend a su fila original en el Excel
                backendResults.forEach((r: BulkResultItem, backendIdx: number) => {
                    combinedResults.push({
                        ...r,
                        row: originalIndices[backendIdx] !== undefined ? originalIndices[backendIdx] : r.row
                    })
                })
                successCount = data.total_success || 0
            }

            combinedResults.sort((a, b) => a.row - b.row)

            const totalItemsProcessed = currentData.length
            const failedCount = totalItemsProcessed - successCount

            setValidationResults(combinedResults)
            setTotalSuccess(successCount)
            setTotalFailed(failedCount)
            setValidated(true)
            setHasChanges(false)

            if (failedCount === 0) {
                if (!dataToValidate) toast.success('¡Todos los dispositivos pasaron la validación!')
                return true
            } else {
                if (!dataToValidate) toast(`${successCount} de ${totalItemsProcessed} listos. Revisar errores.`, { icon: '⚠️' })
                return false
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Error al validar los dispositivos')
            return false
        } finally {
            setValidating(false)
        }
    }

    const handleContinue = async () => {
        if (hasChanges || !validated) {
            const success = await handleValidate()
            if (success) setStep(2)
        } else if (totalFailed === 0) {
            setStep(2)
        } else {
            toast.error('Corrige los errores antes de continuar')
        }
    }

    React.useEffect(() => {
        if (hasChanges && parsedData.length > 0) {
            const timer = setTimeout(() => {
                handleValidate(parsedData).catch(() => {})
            }, 800)
            return () => clearTimeout(timer)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [parsedData, hasChanges])

    const validItems = validated
        ? parsedData
              .filter((_, index) => {
                  const result = validationResults.find((r) => r.row === index + 1)
                  return result?.success === true
              })
              .map((item) => {
                  const cleanItem: BulkDeviceItem = {
                      imei: item.imei.trim(),
                      cod_sim: item.cod_sim.trim()
                  }
                  if (item.sim_phone_number?.trim()) cleanItem.sim_phone_number = item.sim_phone_number.trim()
                  if (item.sim_provider?.trim()) cleanItem.sim_provider = item.sim_provider.trim()
                  return cleanItem
              })
        : []

    const handleImport = async () => {
        if (validItems.length === 0) return
        try {
            setImporting(true)
            const response = await deviceService.bulkImport(validItems)
            const data = response.data
            setImportResults(data.results || [])
            setTotalSuccess(data.total_success || 0)
            setTotalFailed(data.total_failed || 0)
            setStep(3)
            if (data.total_failed === 0) {
                toast.success(`¡${data.total_success} dispositivos importados exitosamente!`)
            } else {
                toast.error(`${data.total_failed} dispositivos no pudieron ser importados`)
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Error al importar los dispositivos')
        } finally {
            setImporting(false)
        }
    }

    const handleExportResults = () => {
        const exportData = importResults.map((r) => ({
            Fila: r.row,
            IMEI: r.imei,
            'Código SIM': r.cod_sim,
            Estado: r.success ? 'Importado' : 'Error',
            Errores: r.errors?.join(', ') || '',
        }))
        const ws = XLSX.utils.json_to_sheet(exportData)
        const wb = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(wb, ws, 'Resultados')
        const today = new Date().toISOString().slice(0, 10)
        XLSX.writeFile(wb, `importacion_resultados_${today}.xlsx`)
    }

    const handleFinish = () => {
        handleClose()
        onSuccess()
    }

    const stepVariants = {
        enter: { opacity: 0, x: 30 },
        center: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -30 },
    }

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
            <DialogContent className="max-w-[95vw] lg:max-w-[1200px] h-[95vh] flex flex-col p-4 sm:p-6 overflow-hidden">
                <DialogHeader className="flex-shrink-0">
                    <DialogTitle className="flex items-center gap-3">
                        <FileSpreadsheet className="h-5 w-5 text-primary" />
                        Importación Masiva de Dispositivos
                    </DialogTitle>
                    <DialogDescription>
                        {step === 1 && 'Paso 1 de 3 — Cargue su archivo y valide los datos'}
                        {step === 2 && 'Paso 2 de 3 — Confirme los dispositivos a importar'}
                        {step === 3 && 'Paso 3 de 3 — Resultados de la importación'}
                    </DialogDescription>
                </DialogHeader>

                {/* Progress indicator */}
                <div className="flex items-center gap-2 px-1">
                    {[1, 2, 3].map((s) => (
                        <div key={s} className="flex items-center flex-1">
                            <div
                                className={`h-2 flex-1 rounded-full transition-all duration-500 ${
                                    s <= step
                                        ? 'bg-gradient-to-r from-primary to-primary/80'
                                        : 'bg-muted'
                                }`}
                            />
                        </div>
                    ))}
                </div>

                <AnimatePresence mode="wait">
                    {/* ─── STEP 1: Upload & Validate ─── */}
                    {step === 1 && (
                        <motion.div
                            key="step1"
                            variants={stepVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{ duration: 0.25 }}
                            className="flex flex-col gap-4 flex-1 min-h-0"
                        >
                            {/* Drop zone */}
                            {parsedData.length === 0 ? (
                                <div
                                    onDrop={handleDrop}
                                    onDragOver={handleDragOver}
                                    onDragLeave={handleDragLeave}
                                    onClick={() => fileInputRef.current?.click()}
                                    className={`
                                        border-2 border-dashed rounded-xl p-10 text-center cursor-pointer
                                        transition-all duration-300 group
                                        ${dragOver
                                            ? 'border-primary bg-primary/5 scale-[1.01]'
                                            : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50'
                                        }
                                    `}
                                >
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept=".xlsx,.xls,.csv"
                                        className="hidden"
                                        onChange={handleFileSelect}
                                    />
                                    <Upload className={`mx-auto h-12 w-12 mb-4 transition-colors ${
                                        dragOver ? 'text-primary' : 'text-muted-foreground/40 group-hover:text-primary/60'
                                    }`} />
                                    <p className="text-sm font-medium text-foreground">
                                        Arrastre su archivo aquí o haga clic para seleccionar
                                    </p>
                                    <p className="text-xs text-muted-foreground mt-2">
                                        Formatos: .xlsx, .xls, .csv — Columnas: imei, cod_sim, sim_phone_number (opcional), sim_provider (opcional)
                                    </p>
                                </div>
                            ) : (
                                <>
                                    {/* File info bar */}
                                    <div className="flex items-center justify-between rounded-lg border bg-muted/30 px-4 py-2.5">
                                        <div className="flex items-center gap-2.5">
                                            <FileSpreadsheet className="h-4 w-4 text-green-600" />
                                            <span className="text-sm font-medium">{fileName}</span>
                                            <Badge variant="secondary" className="text-xs">
                                                {parsedData.length} registros
                                            </Badge>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => {
                                                setParsedData([])
                                                setFileName('')
                                                setValidated(false)
                                                setValidationResults([])
                                            }}
                                            className="h-7 px-2 text-muted-foreground hover:text-destructive"
                                        >
                                            <X className="h-3.5 w-3.5 mr-1" />
                                            Cambiar
                                        </Button>
                                    </div>

                                    {/* Validation summary */}
                                    {validated && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="flex gap-3"
                                        >
                                            <div className="flex-1 rounded-lg border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/30 px-4 py-2.5">
                                                <div className="flex items-center gap-2">
                                                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                                                    <span className="text-sm font-semibold text-green-700 dark:text-green-400">
                                                        {totalSuccess} válidos
                                                    </span>
                                                </div>
                                            </div>
                                            {totalFailed > 0 && (
                                                <div className="flex-1 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/30 px-4 py-2.5">
                                                    <div className="flex items-center gap-2">
                                                        <XCircle className="h-4 w-4 text-red-500" />
                                                        <span className="text-sm font-semibold text-red-600 dark:text-red-400">
                                                            {totalFailed} con errores
                                                        </span>
                                                    </div>
                                                </div>
                                            )}
                                        </motion.div>
                                    )}

                                    {/* Warning if there are errors */}
                                    {validated && totalFailed > 0 && (
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="flex items-start gap-2 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 px-4 py-3"
                                        >
                                            <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                                            <p className="text-xs text-amber-700 dark:text-amber-400">
                                                Los dispositivos con errores <strong>NO serán importados</strong>.
                                                Solo se importarán los <strong>{totalSuccess}</strong> válidos.
                                            </p>
                                        </motion.div>
                                    )}

                                    {/* Preview table */}
                                    {/* Preview table */}
                                    <div className="flex-1 overflow-auto bg-background rounded-md border min-h-0 relative">
                                        <Table className="relative w-full">
                                            <TableHeader className="sticky top-0 z-20 bg-muted/95 backdrop-blur shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
                                                <TableRow>
                                                    <TableHead className="w-[50px] text-center">#</TableHead>
                                                    {validated && (
                                                        <TableHead className="w-[60px] text-center">Estado</TableHead>
                                                    )}
                                                    <TableHead className="w-[180px]">IMEI</TableHead>
                                                    <TableHead className="w-[180px]">Cód. SIM</TableHead>
                                                    <TableHead className="w-[120px]">Teléfono</TableHead>
                                                    <TableHead className="w-[120px]">Proveedor</TableHead>
                                                    {validated && <TableHead className="min-w-[200px]">Errores</TableHead>}
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {parsedData.map((item, idx) => {
                                                    const result = validationResults.find(
                                                        (r) => r.row === idx + 1
                                                    )
                                                    const hasError = validated && result && !result.success
                                                    
                                                    const imeiErrors = result?.errors?.filter(e => e.toLowerCase().includes('imei')) || []
                                                    const simErrors = result?.errors?.filter(e => e.toLowerCase().includes('sim') || e.toLowerCase().includes('código')) || []

                                                    const hasImeiError = hasError && imeiErrors.length > 0
                                                    const hasSimError = hasError && simErrors.length > 0

                                                    return (
                                                        <React.Fragment key={idx}>
                                                        <TableRow
                                                            className={
                                                                hasError 
                                                                    ? 'bg-red-50/20 dark:bg-red-950/10 hover:bg-red-50/40 dark:hover:bg-red-950/20'
                                                                    : ''
                                                            }
                                                        >
                                                            <TableCell className="text-center text-muted-foreground text-xs pt-4 align-top">
                                                                {idx + 1}
                                                            </TableCell>
                                                            {validated && (
                                                                <TableCell className="text-center pt-4 align-top">
                                                                    {result?.success ? (
                                                                        <CheckCircle2 className="h-4 w-4 text-green-600 mx-auto" />
                                                                    ) : result ? (
                                                                        <XCircle className="h-4 w-4 text-destructive mx-auto" />
                                                                    ) : (
                                                                        <span className="text-muted-foreground">-</span>
                                                                    )}
                                                                </TableCell>
                                                            )}
                                                            <TableCell className="font-mono text-xs p-2 align-top pt-3">
                                                                <Input 
                                                                    value={item.imei} 
                                                                    onChange={(e) => handleCellChange(idx, 'imei', e.target.value)}
                                                                    className={`h-8 font-mono w-full min-w-[140px] focus-visible:ring-1 ${hasImeiError ? 'border-destructive focus-visible:ring-destructive text-destructive' : ''}`}
                                                                />
                                                            </TableCell>
                                                            <TableCell className="font-mono text-xs p-2 align-top pt-3">
                                                                <Input 
                                                                    value={item.cod_sim} 
                                                                    onChange={(e) => handleCellChange(idx, 'cod_sim', e.target.value)}
                                                                    className={`h-8 font-mono w-full min-w-[140px] focus-visible:ring-1 ${hasSimError ? 'border-destructive focus-visible:ring-destructive text-destructive' : ''}`}
                                                                />
                                                            </TableCell>
                                                            <TableCell className="text-xs p-2 align-top pt-3">
                                                                <Input 
                                                                    value={item.sim_phone_number || ''} 
                                                                    onChange={(e) => handleCellChange(idx, 'sim_phone_number', e.target.value)}
                                                                    className="h-8 w-full min-w-[110px] focus-visible:ring-1"
                                                                />
                                                            </TableCell>
                                                            <TableCell className="text-xs p-2 align-top pt-3">
                                                                <Input 
                                                                    value={item.sim_provider || ''} 
                                                                    onChange={(e) => handleCellChange(idx, 'sim_provider', e.target.value)}
                                                                    className="h-8 w-full min-w-[110px] focus-visible:ring-1"
                                                                />
                                                            </TableCell>
                                                            {validated && (
                                                                <TableCell className="p-2 align-top min-w-[200px]">
                                                                    {hasError && result.errors && result.errors.length > 0 && (
                                                                        <div className="flex flex-col gap-1 w-full text-xs text-destructive py-2 px-3 bg-red-50 dark:bg-red-900/20 rounded-md border border-red-100 dark:border-red-900/30 shadow-sm mt-0.5">
                                                                            {result.errors.map((err, i) => (
                                                                                <p key={i} className="leading-tight font-medium tracking-tight">
                                                                                    • {err}
                                                                                </p>
                                                                            ))}
                                                                        </div>
                                                                    )}
                                                                </TableCell>
                                                            )}
                                                        </TableRow>
                                                        </React.Fragment>
                                                    )
                                                })}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </>
                            )}

                            {/* Actions */}
                            <div className="flex justify-between items-center pt-2 mt-auto flex-shrink-0">
                                <Button variant="outline" onClick={handleClose}>
                                    Cancelar
                                </Button>
                                <div className="flex gap-2">
                                    <Button onClick={handleContinue} disabled={validating || parsedData.length === 0}>
                                        {validating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Continuar
                                        <ArrowRight className="ml-2 h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* ─── STEP 2: Confirm ─── */}
                    {step === 2 && (
                        <motion.div
                            key="step2"
                            variants={stepVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{ duration: 0.25 }}
                            className="flex flex-col gap-4 flex-1 min-h-0"
                        >
                            {/* Summary cards */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="rounded-xl border bg-gradient-to-br from-green-50 to-emerald-50/50 dark:from-green-950/20 dark:to-emerald-950/10 px-5 py-4">
                                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                                        A importar
                                    </p>
                                    <p className="text-2xl font-bold text-green-700 dark:text-green-400">
                                        {totalSuccess}
                                    </p>
                                </div>
                                {totalFailed > 0 && (
                                    <div className="rounded-xl border bg-gradient-to-br from-red-50 to-rose-50/50 dark:from-red-950/20 dark:to-rose-950/10 px-5 py-4">
                                        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                                            Omitidos (errores)
                                        </p>
                                        <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                                            {totalFailed}
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Valid devices table */}
                            <ScrollArea className="flex-1 max-h-[300px] rounded-md border">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="w-[50px] text-center">#</TableHead>
                                            <TableHead>IMEI</TableHead>
                                            <TableHead>Cód. SIM</TableHead>
                                            <TableHead>Teléfono</TableHead>
                                            <TableHead>Proveedor</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {validItems.map((item, idx) => (
                                            <TableRow key={idx}>
                                                <TableCell className="text-center text-muted-foreground text-xs">
                                                    {idx + 1}
                                                </TableCell>
                                                <TableCell className="font-mono text-xs">
                                                    {item.imei}
                                                </TableCell>
                                                <TableCell className="font-mono text-xs">
                                                    {item.cod_sim}
                                                </TableCell>
                                                <TableCell className="text-xs">
                                                    {item.sim_phone_number || '-'}
                                                </TableCell>
                                                <TableCell className="text-xs">
                                                    {item.sim_provider || '-'}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </ScrollArea>

                            {/* Actions */}
                            <div className="flex justify-between items-center pt-2">
                                <Button variant="outline" onClick={() => setStep(1)}>
                                    <ArrowLeft className="mr-2 h-4 w-4" />
                                    Volver
                                </Button>
                                <Button onClick={handleImport} disabled={importing}>
                                    {importing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Confirmar Importación
                                </Button>
                            </div>
                        </motion.div>
                    )}

                    {/* ─── STEP 3: Results ─── */}
                    {step === 3 && (
                        <motion.div
                            key="step3"
                            variants={stepVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{ duration: 0.25 }}
                            className="flex flex-col gap-4 flex-1 min-h-0"
                        >
                            {/* Result summary badges */}
                            <div className="flex gap-3 flex-wrap">
                                {totalSuccess > 0 && (
                                    <motion.div
                                        initial={{ scale: 0.8, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        transition={{ delay: 0.1 }}
                                    >
                                        <Badge className="px-4 py-2 text-sm bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300 border-green-200 dark:border-green-800 hover:bg-green-100">
                                            <CheckCircle2 className="mr-2 h-4 w-4" />
                                            {totalSuccess} dispositivos importados exitosamente
                                        </Badge>
                                    </motion.div>
                                )}
                                {totalFailed > 0 && (
                                    <motion.div
                                        initial={{ scale: 0.8, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        transition={{ delay: 0.2 }}
                                    >
                                        <Badge className="px-4 py-2 text-sm bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300 border-red-200 dark:border-red-800 hover:bg-red-100">
                                            <XCircle className="mr-2 h-4 w-4" />
                                            {totalFailed} dispositivos no pudieron ser importados
                                        </Badge>
                                    </motion.div>
                                )}
                            </div>

                            {/* Results table */}
                            <ScrollArea className="flex-1 max-h-[300px] rounded-md border">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="w-[50px] text-center">Fila</TableHead>
                                            <TableHead>IMEI</TableHead>
                                            <TableHead>Cód. SIM</TableHead>
                                            <TableHead className="text-center">Estado</TableHead>
                                            <TableHead>Detalle</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {importResults.map((r, idx) => (
                                            <TableRow
                                                key={idx}
                                                className={
                                                    !r.success
                                                        ? 'bg-red-50/50 dark:bg-red-950/10'
                                                        : ''
                                                }
                                            >
                                                <TableCell className="text-center text-xs text-muted-foreground">
                                                    {r.row}
                                                </TableCell>
                                                <TableCell className="font-mono text-xs">
                                                    {r.imei}
                                                </TableCell>
                                                <TableCell className="font-mono text-xs">
                                                    {r.cod_sim}
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    {r.success ? (
                                                        <Badge
                                                            variant="outline"
                                                            className="text-green-600 bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800 text-xs"
                                                        >
                                                            <CheckCircle2 className="h-3 w-3 mr-1" />
                                                            Importado
                                                        </Badge>
                                                    ) : (
                                                        <Badge
                                                            variant="outline"
                                                            className="text-red-500 bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800 text-xs"
                                                        >
                                                            <XCircle className="h-3 w-3 mr-1" />
                                                            Error
                                                        </Badge>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-xs text-muted-foreground">
                                                    {r.success
                                                        ? 'Creado correctamente'
                                                        : r.errors?.join(', ')}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </ScrollArea>

                            {/* Actions */}
                            <div className="flex justify-between items-center pt-2">
                                <Button variant="outline" onClick={handleExportResults}>
                                    <Download className="mr-2 h-4 w-4" />
                                    Exportar resultados
                                </Button>
                                <Button onClick={handleFinish}>
                                    Cerrar
                                </Button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </DialogContent>
        </Dialog>
    )
}
