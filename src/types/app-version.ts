export interface AppVersion {
    app_id: number;
    version_name: string;
    version_code: string;
    url_playstore: string;
    url_applestore: string;
    fecha_release: string; // ISO date string
    mini_supported_version: string;
    is_force_update: boolean;
    plataform: string;
    created_at: string;
    updated_at: string;
}

export interface CreateAppVersionRequest {
    version_name: string;
    version_code: string;
    url_playstore: string;
    url_applestore: string;
    fecha_release: string;
    mini_supported_version: string;
    is_force_update: boolean;
    plataform: string;
}

export interface UpdateAppVersionRequest extends CreateAppVersionRequest { }

export interface AppVersionResponse {
    status: boolean;
    message: string;
    data: AppVersion;
}
