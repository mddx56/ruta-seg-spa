import { format } from "date-fns";

import { deviceInstallationService } from "@/services/device-installation-service";
import type { InstallationReportRow } from "@/types/installations";

export type ReportFormat = "excel" | "pdf";

const TITLE = "Reporte de instalaciones activas";

const COLUMNS: { header: string; width: number; value: (row: InstallationReportRow) => string | number }[] = [
    { header: "MARCA", width: 16, value: (row) => row.make },
    { header: "MODELO", width: 18, value: (row) => row.model },
    { header: "AÑO", width: 7, value: (row) => row.year || "" },
    { header: "COLOR", width: 12, value: (row) => row.color ?? "" },
    { header: "PLACA", width: 12, value: (row) => row.placa },
    { header: "CHASIS", width: 22, value: (row) => row.chasis ?? "" },
    { header: "EMPRESA", width: 28, value: (row) => row.company },
    { header: "ESTADO", width: 9, value: () => "Activa" },
    { header: "FECHA INSTALACION", width: 19, value: (row) => format(new Date(row.installed_at), "dd/MM/yyyy") },
    { header: "NOTA", width: 30, value: (row) => row.note ?? "" },
];

async function writeExcel(headers: string[], rows: (string | number)[][], fileName: string) {
    const XLSX = await import("xlsx");
    const sheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    sheet["!cols"] = [{ wch: 5 }, ...COLUMNS.map((column) => ({ wch: column.width }))];
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, "Instalaciones");
    XLSX.writeFile(book, `${fileName}.xlsx`);
}

async function writePdf(headers: string[], rows: (string | number)[][], fileName: string, company: string) {
    const [{ jsPDF }, { autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
    const doc = new jsPDF({ orientation: "landscape", format: "letter" });
    doc.setFontSize(13);
    doc.text(`${company} - ${TITLE}`, 10, 12);
    doc.setFontSize(9);
    doc.text(`Generado: ${format(new Date(), "dd/MM/yyyy HH:mm")}   Total: ${rows.length}`, 10, 18);
    autoTable(doc, {
        head: [headers],
        body: rows,
        startY: 22,
        margin: { left: 10, right: 10 },
        theme: "grid",
        styles: { fontSize: 7, cellPadding: 1.2, overflow: "linebreak" },
        headStyles: { fillColor: [217, 217, 217], textColor: 0, halign: "center" },
    });
    doc.save(`${fileName}.pdf`);
}

/** Descarga todas las instalaciones activas, sin importar la búsqueda ni los filtros de la pantalla. */
export async function exportActiveInstallations(target: ReportFormat, company: string) {
    const report: InstallationReportRow[] = await deviceInstallationService.getActiveReport();
    if (report.length === 0) return 0;

    const headers = ["#", ...COLUMNS.map((column) => column.header)];
    const rows = report.map((row, index) => [index + 1, ...COLUMNS.map((column) => column.value(row))]);
    const fileName = `instalaciones_activas_${format(new Date(), "yyyy-MM-dd")}`;

    if (target === "excel") await writeExcel(headers, rows, fileName);
    else await writePdf(headers, rows, fileName, company);
    return report.length;
}
