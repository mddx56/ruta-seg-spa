import { apiClient, ApiError } from '@/services/api-client';
import type { Access } from '@/types/access';
import type {
  AuditPage,
  AuditQuery,
  Catalog,
  CatalogOrder,
  IamMode,
  PermissionsDiff,
  RoleDetail,
  RoleGrant,
  RoleSummary,
  RoleUser,
  SimulationResult,
  SyncResult,
  TenantAccess,
  TenantAccessResult,
  TenantAccessUpdate,
  UserRolePreview,
} from '@/types/iam';

const rolesBase = (mode: IamMode) => (mode === 'platform' ? '/platform/templates' : '/iam/roles');

const clean = (params: Record<string, string | number | undefined>) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== ''));

export const iamErrorCode = (error: unknown): string | undefined =>
  error instanceof ApiError ? (error.details as { code?: string } | undefined)?.code : undefined;

export const iamService = {
  me: () => apiClient.get<Access>('/iam/me'),
  simulate: (params: { role_id?: string; user_id?: string; client: string }) =>
    apiClient.get<SimulationResult>('/iam/simulate', { params: clean(params) }),

  listRoles: (mode: IamMode, params: { q?: string; status?: string } = {}) =>
    apiClient.get<RoleSummary[]>(rolesBase(mode), { params: clean(params) }),
  listTemplates: () => apiClient.get<RoleSummary[]>('/iam/templates'),
  getRole: (mode: IamMode, id: string) => apiClient.get<RoleDetail>(`${rolesBase(mode)}/${id}`),
  createRole: (mode: IamMode, payload: { name: string; description: string }) =>
    apiClient.post<RoleSummary>(rolesBase(mode), payload),
  copyRole: (id: string, payload: { name: string; description: string }) =>
    apiClient.post<{ role: RoleSummary; skipped: string[] }>(`/iam/roles/${id}/copy`, payload),
  updateRole: (mode: IamMode, id: string, payload: { name?: string; description?: string; status?: boolean }) =>
    apiClient.put<RoleSummary>(`${rolesBase(mode)}/${id}`, payload),
  setDefault: (id: string) => apiClient.put<null>(`/iam/roles/${id}/default`),
  deleteRole: (mode: IamMode, id: string, reassignTo?: string) =>
    apiClient.delete<null>(`${rolesBase(mode)}/${id}`, { params: clean({ reassign_to_role_id: reassignTo }) }),
  roleUsers: (id: string) => apiClient.get<RoleUser[]>(`/iam/roles/${id}/users`),
  previewPermissions: (mode: IamMode, id: string, grants: RoleGrant[], expectedVersion: string) =>
    apiClient.post<PermissionsDiff>(`${rolesBase(mode)}/${id}/permissions/preview`, {
      grants,
      expected_version: expectedVersion,
    }),
  replacePermissions: (mode: IamMode, id: string, grants: RoleGrant[], expectedVersion: string) =>
    apiClient.put<PermissionsDiff>(`${rolesBase(mode)}/${id}/permissions`, {
      grants,
      expected_version: expectedVersion,
    }),

  changeUserRole: (userId: string, roleId: string) =>
    apiClient.put<null>(`/iam/users/${userId}/role`, { role_id: roleId }),
  changeUserRoleBulk: (userIds: string[], roleId: string) =>
    apiClient.post<null>('/iam/users/role/bulk', { user_ids: userIds, role_id: roleId }),
  previewUserRole: (userId: string, roleId: string) =>
    apiClient.post<UserRolePreview>(`/iam/users/${userId}/role/preview`, { role_id: roleId }),

  catalog: (mode: IamMode, client?: string) =>
    apiClient.get<Catalog>(mode === 'platform' ? '/platform/catalog' : '/iam/catalog', { params: clean({ client }) }),
  updateModule: (code: string, payload: { label?: string; link?: string; icon?: string; status?: boolean }) =>
    apiClient.put<null>(`/platform/catalog/modules/${code}`, payload),
  updateInterface: (code: string, payload: { label?: string; link?: string; icon?: string; status?: boolean }) =>
    apiClient.put<null>(`/platform/catalog/interfaces/${code}`, payload),
  createModule: (payload: { code: string; label: string; link?: string; icon?: string; kind?: string }) =>
    apiClient.post<null>('/platform/catalog/modules', payload),
  createInterface: (payload: {
    client: string;
    module: string;
    slug: string;
    label: string;
    link: string;
    icon?: string;
    actions: { action: string; label: string }[];
  }) => apiClient.post<null>('/platform/catalog/interfaces', payload),
  addAction: (interfaceCode: string, payload: { action: string; label: string }) =>
    apiClient.post<null>(`/platform/catalog/interfaces/${interfaceCode}/actions`, payload),
  removeAction: (interfaceCode: string, action: string) =>
    apiClient.delete<null>(`/platform/catalog/interfaces/${interfaceCode}/actions/${action}`),
  reorderCatalog: (order: CatalogOrder) => apiClient.put<null>('/platform/catalog/order', order),
  syncCatalog: () => apiClient.post<SyncResult>('/platform/catalog/sync'),

  getTenantAccess: (tenantId: string) => apiClient.get<TenantAccess>(`/platform/tenants/${tenantId}/access`),
  updateTenantAccess: (tenantId: string, payload: TenantAccessUpdate) =>
    apiClient.put<TenantAccessResult>(`/platform/tenants/${tenantId}/access`, payload),
  copyTenantAccess: (tenantId: string, fromTenantId: string) =>
    apiClient.post<TenantAccessResult>(`/platform/tenants/${tenantId}/access/copy`, { from_tenant_id: fromTenantId }),

  audit: (mode: IamMode, query: AuditQuery) =>
    apiClient.get<AuditPage>(mode === 'platform' ? '/platform/audit' : '/iam/audit', { params: clean({ ...query }) }),
};
