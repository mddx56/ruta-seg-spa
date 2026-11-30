import { format } from "date-fns";

import { deviceService } from "@/services/device-service";

const COLUMN_WIDTHS = [{ wch: 25 }, { wch: 25 }, { wch: 18 }, { wch: 16 }, { wch: 10 }];

/** Descarga los dispositivos en un Excel. La librería de Excel pesa mucho: solo se carga al exportar. */
export async function exportDevicesToExcel(includeAll: boolean) {
    const [response, XLSX] = await Promise.all([deviceService.exportDevices(includeAll), import("xlsx")]);

    const rows = response.data.map((item) => ({
        IMEI: item.imei,
        "Código SIM": item.cod_sim,
        "Número Teléfono": item.sim_phone_number,
        Proveedor: item.sim_provider,
        Estado: item.status,
    }));

    const sheet = XLSX.utils.json_to_sheet(rows);
    sheet["!cols"] = COLUMN_WIDTHS;
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, "Dispositivos");
    XLSX.writeFile(book, `dispositivos_${format(new Date(), "yyyy-MM-dd")}.xlsx`);
}
