export type PermissionScope = 'own' | 'group' | 'tenant';

export interface AccessInterface {
  code: string;
  label: string;
  link: string;
  icon?: string;
  sort: number;
  actions: Record<string, PermissionScope>;
}

export interface AccessModule {
  code: string;
  label: string;
  icon?: string;
  sort: number;
  interfaces: AccessInterface[];
}

export interface Access {
  client: string;
  role: { id: string; code: string; name: string } | null;
  all_access: boolean;
  modules: AccessModule[];
  permissions: Record<string, PermissionScope>;
}
