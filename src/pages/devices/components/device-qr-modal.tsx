import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { jsPDF } from "jspdf";

import { Device } from "@/types/schemas";
import { FormDialog } from "@/components/custom/form-dialog";
import { Button } from "@/components/ui/button";
import { useTenantBrand } from "@/hooks/use-tenant-branding";

interface DeviceQrModalProps {
    isOpen: boolean;
    onClose: () => void;
    device: Device | null;
}

export const DeviceQrModal: React.FC<DeviceQrModalProps> = ({
    isOpen,
    onClose,
    device,
}) => {
    const [qrDataUrl, setQrDataUrl] = useState<string>("");
    const [loading, setLoading] = useState(false);
    const imei = device?.imei || "";
    const { logo } = useTenantBrand();
    const qrCodeValue = imei ? `D-${imei}` : "";

    useEffect(() => {
        if (!isOpen || !qrCodeValue) {
            setQrDataUrl("");
            return;
        }

        let mounted = true;
        setLoading(true);

        const generateQR = async () => {
            try {
                const qrSize = 300;
                const qrUrl = await QRCode.toDataURL(qrCodeValue, {
                    width: qrSize,
                    margin: 3,
                    errorCorrectionLevel: "H",
                });

                const canvas = document.createElement("canvas");
                canvas.width = qrSize;
                canvas.height = qrSize;
                const ctx = canvas.getContext("2d");
                if (!ctx) return;

                const imgQR = new Image();
                imgQR.src = qrUrl;
                await new Promise((resolve, reject) => {
                    imgQR.onload = resolve;
                    imgQR.onerror = reject;
                });
                ctx.drawImage(imgQR, 0, 0, qrSize, qrSize);

                const imgLogo = new Image();
                imgLogo.src = logo;
                await new Promise((resolve, reject) => {
                    imgLogo.onload = resolve;
                    imgLogo.onerror = reject;
                });

                // Dibujar el Logo Satellite
                const satelliteSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10a7.31 7.31 0 0 0 10 10Z"/><path d="m9 15 3-3"/><path d="M17 13a6 6 0 0 0-6-6"/><path d="M21 17a10 10 0 0 0-10-10"/></svg>`;
                const satelliteUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(satelliteSvg);
                const imgSatellite = new Image();
                imgSatellite.src = satelliteUrl;
                await new Promise((resolve, reject) => {
                    imgSatellite.onload = resolve;
                    imgSatellite.onerror = reject;
                });

                // Área central más pequeña para no destruir demasiados módulos QR
                const areaWidth = qrSize * 0.22;
                const areaHeight = qrSize * 0.24;
                const x = (qrSize - areaWidth) / 2;
                const y = (qrSize - areaHeight) / 2;

                ctx.fillStyle = "white";
                ctx.fillRect(x, y, areaWidth, areaHeight);

                const gap = 2;
                let vianW = areaWidth * 0.85;
                let vianH = vianW * (imgLogo.height / imgLogo.width || 1);
                
                const iconSize = areaWidth * 0.40;
                
                const totalH = vianH + gap + iconSize;
                const startY = y + (areaHeight - totalH) / 2;
                
                const vianX = x + (areaWidth - vianW) / 2;
                ctx.drawImage(imgLogo, vianX, startY, vianW, vianH);
                
                const iconX = x + (areaWidth - iconSize) / 2;
                ctx.drawImage(imgSatellite, iconX, startY + vianH + gap, iconSize, iconSize);

                if (mounted) {
                    setQrDataUrl(canvas.toDataURL("image/png"));
                    setLoading(false);
                }
            } catch (err) {
                console.error("Error al generar QR compuesto:", err);
                if (mounted) setLoading(false);
            }
        };

        generateQR();

        return () => {
            mounted = false;
        };
    }, [isOpen, qrCodeValue]);

    const handleDownloadPng = () => {
        if (!qrDataUrl) return;
        const link = document.createElement("a");
        link.download = `qr-device-${imei}.png`;
        link.href = qrDataUrl;
        link.click();
    };

    const handleDownloadPdf = () => {
        if (!qrDataUrl) return;
        const pdf = new jsPDF({
            orientation: "portrait",
            unit: "mm",
            format: "a4",
        });

        const pageWidth = pdf.internal.pageSize.getWidth();
        const qrSize = 80;
        const x = (pageWidth - qrSize) / 2;
        const y = 40;

        pdf.setFontSize(14);
        pdf.text("Código QR - IMEI del Dispositivo", pageWidth / 2, 25, {
            align: "center",
        });

        pdf.setFontSize(10);
        pdf.text(`IMEI: ${imei}`, pageWidth / 2, 33, { align: "center" });
        pdf.text(`Código: D-${imei}`, pageWidth / 2, 38, { align: "center" });

        pdf.addImage(qrDataUrl, "PNG", x, y, qrSize, qrSize);
        pdf.save(`qr-device-${imei}.pdf`);
    };

    return (
        <FormDialog
            title="Código QR del Dispositivo"
            description="QR generado con el IMEI del dispositivo."
            isOpen={isOpen}
            onClose={onClose}
            footer={
                <>
                    <Button variant="outline" onClick={onClose}>
                        Cerrar
                    </Button>
                    <Button onClick={handleDownloadPng} disabled={!imei || !qrDataUrl}>
                        Descargar PNG
                    </Button>
                    <Button onClick={handleDownloadPdf} disabled={!imei || !qrDataUrl}>
                        Descargar PDF
                    </Button>
                </>
            }
        >
            <div className="space-y-4">
                {!imei && (
                    <p className="text-sm text-red-600">
                        Este dispositivo no tiene IMEI, no se puede generar el QR.
                    </p>
                )}

                <div className="flex flex-col items-center gap-2">
                    {qrDataUrl ? (
                        <img
                            src={qrDataUrl}
                            alt="QR Code"
                            className="border rounded-lg bg-white"
                            width={256}
                            height={256}
                        />
                    ) : (
                        <div
                            className="border rounded-lg bg-white flex items-center justify-center text-sm text-gray-500"
                            style={{ width: 256, height: 256 }}
                        >
                            {loading ? "Cargando..." : "No disponible"}
                        </div>
                    )}
                </div>
            </div>
        </FormDialog>
    );
};
