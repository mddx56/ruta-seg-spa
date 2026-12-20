const SEPARATOR = ';'
const BYTE_ORDER_MARK = '\uFEFF'

export type CsvCell = string | number | boolean | null | undefined

function escapeCell(value: CsvCell): string {
    const text = value == null ? '' : String(value)
    return /[";\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

/** Separado por punto y coma y con BOM para que Excel en español lo abra con tildes y en columnas. */
export function toCsv(headers: string[], rows: CsvCell[][]): string {
    const lines = [headers, ...rows].map((row) => row.map(escapeCell).join(SEPARATOR))
    return BYTE_ORDER_MARK + lines.join('\r\n')
}

export function downloadCsv(fileName: string, content: string) {
    const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    link.click()
    URL.revokeObjectURL(url)
}
