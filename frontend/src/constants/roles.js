export const ROLES = {
  ADMIN: 'admin',
  USER: 'user',  // Thay STAFF thành USER theo yêu cầu
};

// Helper functions
export const isAdmin = (role) => role === ROLES.ADMIN;
export const isUser = (role) => role === ROLES.USER;
export const hasRole = (role, allowedRoles) => allowedRoles.includes(role);

// Role labels in Vietnamese
export const ROLE_LABELS = {
  [ROLES.ADMIN]: 'Quản trị viên',
  [ROLES.USER]: 'Người dùng',
};

// Role permissions
export const ROLE_PERMISSIONS = {
  [ROLES.ADMIN]: {
    canViewAll: true,
    canEdit: true,
    canDelete: true,
    canCreate: true,
    canManageUsers: true,
    canViewLogs: true,
  },
  [ROLES.USER]: {
    canViewAll: false,
    canEdit: true,
    canDelete: true,
    canCreate: true,
    canManageUsers: false,
    canViewLogs: false,
  },
};