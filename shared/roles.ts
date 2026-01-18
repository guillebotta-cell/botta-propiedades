/**
 * User Roles and Permissions for Botta Propiedades
 * 
 * This file defines the role hierarchy and permissions for the platform.
 */

// Role types
export type UserRole = "user" | "agent" | "admin";

// Role definitions with descriptions
export const ROLES = {
  user: {
    name: "Usuario",
    description: "Usuario público que puede ver propiedades y guardar favoritos",
    level: 1,
  },
  agent: {
    name: "Agente",
    description: "Agente inmobiliario que puede crear y gestionar propiedades",
    level: 2,
  },
  admin: {
    name: "Administrador",
    description: "Administrador con acceso completo al sistema",
    level: 3,
  },
} as const;

// Permission definitions
export const PERMISSIONS = {
  // Property permissions
  PROPERTY_VIEW: "property:view",
  PROPERTY_CREATE: "property:create",
  PROPERTY_EDIT: "property:edit",
  PROPERTY_DELETE: "property:delete",
  PROPERTY_FEATURE: "property:feature",
  
  // User permissions
  USER_VIEW: "user:view",
  USER_EDIT: "user:edit",
  USER_DELETE: "user:delete",
  USER_MANAGE_ROLES: "user:manage_roles",
  
  // Favorites permissions
  FAVORITES_VIEW: "favorites:view",
  FAVORITES_MANAGE: "favorites:manage",
  
  // Contact permissions
  CONTACT_VIEW: "contact:view",
  CONTACT_RESPOND: "contact:respond",
  
  // Analytics permissions
  ANALYTICS_VIEW: "analytics:view",
  ANALYTICS_EXPORT: "analytics:export",
  
  // Settings permissions
  SETTINGS_VIEW: "settings:view",
  SETTINGS_EDIT: "settings:edit",
  
  // Cities/Neighborhoods permissions
  LOCATIONS_MANAGE: "locations:manage",
} as const;

export type Permission = typeof PERMISSIONS[keyof typeof PERMISSIONS];

// Role-Permission mapping
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  user: [
    PERMISSIONS.PROPERTY_VIEW,
    PERMISSIONS.FAVORITES_VIEW,
    PERMISSIONS.FAVORITES_MANAGE,
  ],
  agent: [
    // All user permissions
    PERMISSIONS.PROPERTY_VIEW,
    PERMISSIONS.FAVORITES_VIEW,
    PERMISSIONS.FAVORITES_MANAGE,
    // Agent-specific permissions
    PERMISSIONS.PROPERTY_CREATE,
    PERMISSIONS.PROPERTY_EDIT,
    PERMISSIONS.PROPERTY_DELETE,
    PERMISSIONS.CONTACT_VIEW,
    PERMISSIONS.CONTACT_RESPOND,
    PERMISSIONS.ANALYTICS_VIEW,
  ],
  admin: [
    // All permissions
    PERMISSIONS.PROPERTY_VIEW,
    PERMISSIONS.PROPERTY_CREATE,
    PERMISSIONS.PROPERTY_EDIT,
    PERMISSIONS.PROPERTY_DELETE,
    PERMISSIONS.PROPERTY_FEATURE,
    PERMISSIONS.USER_VIEW,
    PERMISSIONS.USER_EDIT,
    PERMISSIONS.USER_DELETE,
    PERMISSIONS.USER_MANAGE_ROLES,
    PERMISSIONS.FAVORITES_VIEW,
    PERMISSIONS.FAVORITES_MANAGE,
    PERMISSIONS.CONTACT_VIEW,
    PERMISSIONS.CONTACT_RESPOND,
    PERMISSIONS.ANALYTICS_VIEW,
    PERMISSIONS.ANALYTICS_EXPORT,
    PERMISSIONS.SETTINGS_VIEW,
    PERMISSIONS.SETTINGS_EDIT,
    PERMISSIONS.LOCATIONS_MANAGE,
  ],
};

// Helper functions
export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function hasAnyPermission(role: UserRole, permissions: Permission[]): boolean {
  return permissions.some((p) => hasPermission(role, p));
}

export function hasAllPermissions(role: UserRole, permissions: Permission[]): boolean {
  return permissions.every((p) => hasPermission(role, p));
}

export function getRoleLevel(role: UserRole): number {
  return ROLES[role]?.level ?? 0;
}

export function isRoleAtLeast(userRole: UserRole, requiredRole: UserRole): boolean {
  return getRoleLevel(userRole) >= getRoleLevel(requiredRole);
}

export function getRoleName(role: UserRole): string {
  return ROLES[role]?.name ?? role;
}

export function getRoleDescription(role: UserRole): string {
  return ROLES[role]?.description ?? "";
}

// List of all roles for UI selects
export const ROLE_OPTIONS = [
  { value: "user", label: "Usuario", description: ROLES.user.description },
  { value: "agent", label: "Agente", description: ROLES.agent.description },
  { value: "admin", label: "Administrador", description: ROLES.admin.description },
] as const;
