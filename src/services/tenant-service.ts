import { apiClient } from '@/services/api-client';
import type { PublicTenant, Tenant, TenantPayload } from '@/types/tenants';

export const getPublicTenant = () => apiClient.get<PublicTenant>('/tenant/public');

export const getTenants = () => apiClient.get<Tenant[]>('/tenants');

export const createTenant = (payload: TenantPayload) => apiClient.post<Tenant>('/tenants', payload);

export const updateTenant = (id: string, payload: TenantPayload) =>
  apiClient.put<Tenant>(`/tenants/${id}`, payload);

export const toggleTenantStatus = (id: string) => apiClient.patch<Tenant>(`/tenants/${id}/status`);
