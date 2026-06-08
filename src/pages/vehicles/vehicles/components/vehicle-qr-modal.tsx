import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { jsPDF } from "jspdf";

import { Vehicle } from "@/types/vehicles";
import { Modal } from "@/components/custom/modal";
import { Button } from "@/components/ui/button";

interface VehicleQrModalProps {
    isOpen: boolean;
    onClose: () => void;
    vehicle: Vehicle | null;
}

export const VehicleQrModal: React.FC<VehicleQrModalProps> = ({
    isOpen,
    onClose,
    vehicle,
}) => {
    const [qrDataUrl, setQrDataUrl] = useState<string>("");
    const [loading, setLoading] = useState(false);
    const chasis = vehicle?.chasis || "";
    const qrCodeValue = chasis ? `V-${chasis}` : "";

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
                // Generamos código QR con alto nivel de corrección (H) porque pondremos un logo en el centro
                const qrUrl = await QRCode.toDataURL(qrCodeValue, {
                    width: qrSize,
                    margin: 3,
                    errorCorrectionLevel: 'H'
                });

                // Creamos canvas en memoria para combinar QR + Logo
                const canvas = document.createElement("canvas");
                canvas.width = qrSize;
                canvas.height = qrSize;
                const ctx = canvas.getContext("2d");
                if (!ctx) return;

                // Dibujar el QR
                const imgQR = new Image();
                imgQR.src = qrUrl;
                await new Promise((resolve, reject) => {
                    imgQR.onload = resolve;
                    imgQR.onerror = reject;
                });
                ctx.drawImage(imgQR, 0, 0, qrSize, qrSize);

                // Dibujar el Logo Vian
                const imgLogo = new Image();
                imgLogo.src = "/logort.png";
                // Esperamos a que cargue el logo
                await new Promise((resolve, reject) => {
                    imgLogo.onload = resolve;
                    imgLogo.onerror = reject;
                });

                // Dibujar el ícono de Carro (para diferenciar de dispositivos)
                const carSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>`;
                const carUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(carSvg);
                const imgCar = new Image();
                imgCar.src = carUrl;
                await new Promise((resolve, reject) => {
                    imgCar.onload = resolve;
                    imgCar.onerror = reject;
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
                ctx.drawImage(imgCar, iconX, startY + vianH + gap, iconSize, iconSize);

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
        link.download = `qr-${vehicle?.placa || "vehiculo"}.png`;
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
        pdf.text("Código QR - Chasis del Vehículo", pageWidth / 2, 25, {
            align: "center",
        });

        if (vehicle?.placa) {
            pdf.setFontSize(12);
            pdf.text(`Placa: ${vehicle.placa}`, pageWidth / 2, 32, {
                align: "center",
            });
        }

        if (chasis) {
            pdf.setFontSize(10);
            pdf.text(`Chasis: ${chasis}`, pageWidth / 2, 37, {
                align: "center",
            });
            pdf.text(`Código: V-${chasis}`, pageWidth / 2, 42, {
                align: "center",
            });
        }

        pdf.addImage(qrDataUrl, "PNG", x, y, qrSize, qrSize);
        pdf.save(`qr-${vehicle?.placa || "vehiculo"}.pdf`);
    };

    return (
        <Modal
            title="Código QR del Vehículo"
            description="QR generado con el chasis (VIN) del vehículo."
            isOpen={isOpen}
            onClose={onClose}
            className="sm:max-w-md"
        >
            <div className="space-y-4">
                {!chasis && (
                    <p className="text-sm text-red-600">
                        Este vehículo no tiene chasis registrado, no se puede generar el QR.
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

                <div className="flex justify-end gap-2 pt-2">
                    <Button variant="outline" onClick={onClose}>
                        Cerrar
                    </Button>
                    <Button onClick={handleDownloadPng} disabled={!chasis || !qrDataUrl}>
                        Descargar PNG
                    </Button>
                    <Button onClick={handleDownloadPdf} disabled={!chasis || !qrDataUrl}>
                        Descargar PDF
                    </Button>
                </div>
            </div>
        </Modal>
    );
};
