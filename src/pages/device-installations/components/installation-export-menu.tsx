import { useMutation } from "@tanstack/react-query";
import { Download, FileSpreadsheet, FileText, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useTenantBrand } from "@/hooks/use-tenant-branding";
import { exportActiveInstallations, type ReportFormat } from "../lib/installation-report";

export function InstallationExportMenu() {
    const { appName } = useTenantBrand();
    const report = useMutation({
        mutationFn: (target: ReportFormat) => exportActiveInstallations(target, appName),
        onSuccess: (total) => {
            if (total === 0) toast.error("No hay instalaciones activas para exportar.");
        },
        onError: () => toast.error("No pudimos generar el reporte."),
    });

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" disabled={report.isPending}>
                    {report.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
                    Exportar activas
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => report.mutate("excel")}>
                    <FileSpreadsheet className="mr-2 h-4 w-4" /> Excel
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => report.mutate("pdf")}>
                    <FileText className="mr-2 h-4 w-4" /> PDF
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
