export type IamScope = 'own' | 'group' | 'tenant';

export type RoleSummary = {
  id: string;
  code: string;
  name: string;
  description?: string;
  is_default: boolean;
  is_template: boolean;
  status: boolean;
  users: number;
  permissions: number;
  copies: number;
  version: string;
};

export type RoleGrant = { permission: string; scope: IamScope };
export type RoleDetail = RoleSummary & { grants: RoleGrant[] };

export type PermissionsDiff = {
  role_id: string;
  added: string[];
  removed: string[];
  changed_scope: { permission: string; from: IamScope; to: IamScope }[];
  affected_users: number;
  version: string;
};

export type RoleUser = { id: string; name: string; email: string };

export type UserRolePreview = {
  user_id: string;
  from_role: string;
  to_role: string;
  added: string[];
  removed: string[];
};

export type CatalogAction = {
  permission: string;
  action: string;
  label: string;
  deprecated: boolean;
  max_scope: IamScope | null;
  disabled_reason?: string;
};

export type CatalogInterface = {
  code: string;
  client: string;
  label: string;
  link: string;
  icon?: string;
  sort: number;
  status: boolean;
  enabled: boolean;
  disabled_reason?: string;
  actions: CatalogAction[];
};

export type CatalogModule = {
  code: string;
  label: string;
  link?: string;
  icon?: string;
  kind: string;
  sort: number;
  status: boolean;
  interfaces: CatalogInterface[];
};

export type CatalogClient = { code: string; label: string; status: boolean; enabled: boolean };

export type Catalog = { clients: CatalogClient[]; modules: CatalogModule[]; is_platform_actor: boolean };

export type AccessItem = { code: string; label: string; enabled: boolean };
export type AccessInterface = AccessItem & { client: string; module: string };
export type TenantAccess = {
  tenant_id: string;
  clients: AccessItem[];
  modules: AccessItem[];
  interfaces: AccessInterface[];
};
export type TenantAccessUpdate = {
  clients: Record<string, boolean>;
  modules: Record<string, boolean>;
  interfaces: Record<string, boolean>;
};
export type TenantAccessResult = {
  access: TenantAccess;
  impact: { disabled_interfaces: number; affected_roles: number };
};

export type AuditEntry = {
  id: string;
  tenant_id?: string;
  actor_user_id: string;
  actor_name: string;
  acting_as_platform: boolean;
  entity: string;
  entity_id: string;
  summary: string;
  change: { before?: unknown; after?: unknown };
  created_at: string;
};
export type AuditPage = { items: AuditEntry[]; total: number; page: number; limit: number };
export type AuditQuery = {
  entity?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
  tenant_id?: string;
};


export type SyncResult = {
  created_interfaces: number;
  created_permissions: number;
  deprecated_permissions: number;
  reactivated_permissions: number;
};

export type CatalogOrder = { modules: string[]; interfaces: Record<string, string[]> };
export type IamMode = 'tenant' | 'platform';

export type SimulatedPermission = {
  permission: string;
  label: string;
  granted: boolean;
  scope?: 'own' | 'group' | 'tenant';
  reason?: string;
};

export type SimulationResult = {
  subject: string;
  client: string;
  all_access: boolean;
  permissions: SimulatedPermission[];
};
