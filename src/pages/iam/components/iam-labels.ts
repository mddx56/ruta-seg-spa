import { iamErrorCode } from "@/services/iam-service";

export const REASON_LABELS: Record<string, string> = {
  client_disabled: "El cliente está deshabilitado para esta empresa",
  module_disabled: "El módulo no está habilitado para esta empresa",
  interface_disabled: "La pantalla no está habilitada para esta empresa",
  catalog_inactive: "Elemento inactivo en el catálogo",
  platform_only: "Solo de la plataforma",
  not_granted: "El rol no lo tiene concedido",
  role_inactive: "El rol está inactivo",
  no_permission: "Sin permiso",
};

export const CLIENT_LABELS: Record<string, string> = { web: "Web", mobile: "App móvil" };

export const ERROR_MESSAGES: Record<string, string> = {
  privilege_escalation: "No puedes conceder más de lo que tú mismo tienes.",
  self_modification: "No puedes modificar tu propio rol.",
  last_admin: "La empresa debe conservar al menos un administrador de roles.",
  default_role_required: "Debe existir un rol por defecto.",
  role_in_use: "El rol tiene usuarios asignados: reasígnalos antes de eliminarlo.",
  module_disabled: "El módulo está deshabilitado para esta empresa.",
  view_required: "Para otorgar una acción hay que otorgar también «Ver».",
  protected_role: "Este rol está protegido y no se puede modificar.",
  protected_permission: "Este permiso está protegido para este rol.",
  role_code_taken: "Ya existe un rol con ese nombre.",
  role_modified: "Otra persona modificó este rol. Recarga para ver los cambios.",
  invalid_scope: "Alcance no válido.",
  unknown_permission: "Permiso desconocido.",
  inactive_role: "El rol está inactivo.",
  link_taken: "Ese enlace ya lo usa otra pantalla.",
};

export function iamErrorMessage(error: unknown): string {
  const code = iamErrorCode(error);
  if (code && ERROR_MESSAGES[code]) return ERROR_MESSAGES[code];
  return error instanceof Error && error.message ? error.message : "Algo salió mal.";
}
