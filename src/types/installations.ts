export const INSTALLATION_STATUSES = ["active", "removed"] as const;
export type InstallationStatus = (typeof INSTALLATION_STATUSES)[number];

export interface InstallationOwner {
    id: string;
    name: string;
    email: string;
    image_url?: string;
}

export interface DeviceInstallation {
    installation_id: string;
    imei: string;
    chasis: string | null;
    installed_at: string;
    removed_at?: string;
    install_reason?: string;
    removal_reason?: string;
    status: boolean;
    created_by: { id: string; nombre: string } | null;
    device?: { imei: string; model?: string };
    vehicle: { id: string; placa: string; color?: string };
    owner?: InstallationOwner;
    vehicle_make?: string;
    vehicle_model?: string;
}

export interface InstallationReportRow {
    make: string;
    model: string;
    year: number | null;
    color: string | null;
    placa: string;
    chasis: string | null;
    company: string;
    installed_at: string;
    note: string | null;
}

export interface InstallationPerson {
    id: string;
    name: string;
    role?: string;
}

export interface InstallationHistoryItem {
    installation_id: string;
    imei: string;
    vehicle: { id: string; placa: string; make?: string; model?: string; color?: string };
    installed_at: string;
    removed_at?: string;
    install_reason?: string;
    removal_reason?: string;
    installed_by?: InstallationPerson;
    removed_by?: InstallationPerson;
}

export type HistoryScope = { imei: string } | { vehicleId: string };
