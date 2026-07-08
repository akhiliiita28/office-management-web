const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

// Ensure no trailing slash
export const BASE_URL = rawBaseUrl.replace(/\/$/, "");

export const API_PATHS = {
  AUTH: {
    LOGIN: "/api/v1/auth/login",
  },
  EMPLOYEES: {
    GET_ALL: "/api/v1/employees",
    CREATE: "/api/v1/employees",
    GET_MANAGERS: "/api/v1/employees/managers",
    GET_NEXT_CODE: "/api/v1/employees/next-code",
    GET_ME: "/api/v1/employees/me",
    UPDATE_ME: "/api/v1/employees/me",
    UPDATE: (id) => `/api/v1/employees/${id}`,
    TOGGLE_STATUS: (id) => `/api/v1/employees/${id}/status`,
    UPDATE_BALANCE: (empId, balanceId) => `/api/v1/employees/${empId}/leave-balance/${balanceId}`,
    UPDATE_LEAVE_BALANCE: (empId, balanceId) => `/api/v1/employees/${empId}/leave-balance/${balanceId}`,
  },
  DEPARTMENTS: {
    GET_ALL: "/api/v1/departments",
    CREATE: "/api/v1/departments",
    UPDATE: (id) => `/api/v1/departments/${id}`,
  },
  REQUESTS: {
    GET_WORKFLOWS: "/api/v1/requests/workflows",
    CREATE_WORKFLOW: "/api/v1/requests/workflows",
    GET_TYPES: "/api/v1/requests/types",
    CREATE_TYPE: "/api/v1/requests/types",
    TOGGLE_TYPE_STATUS: (id) => `/api/v1/requests/types/${id}/status`,
    UPDATE_ROUTINGS: (id) => `/api/v1/requests/types/${id}/routings`,
    GET_INBOX: "/api/v1/requests/inbox",
    GET_INBOX_HISTORY: "/api/v1/requests/inbox/history",
    GET_ALL_ORG: "/api/v1/requests/all",
    GET_MY_REQUESTS: "/api/v1/requests/me",
    SUBMIT: "/api/v1/requests",
    UPDATE_STATUS: (id) => `/api/v1/requests/${id}/status`,
  },
  ORGANIZATIONS: {
    GET_ALL: "/api/v1/organizations",
    CREATE: "/api/v1/organizations",
    GET_ADMINS: "/api/v1/organizations/admins",
  },
  SYSTEM: {
    GET_ROLES: "/api/v1/system/roles",
  },
  HR: {
    GET_DASHBOARD: "/api/v1/hr/dashboard",
    DASHBOARD: "/api/v1/hr/dashboard",
    GET_ANALYTICS: "/api/v1/hr/analytics",
    ANALYTICS: "/api/v1/hr/analytics",
  },
  ORG_ADMIN: {
    GET_DASHBOARD: "/api/v1/orgadmin/dashboard",
    GET_AUDIT_LOGS: "/api/v1/orgadmin/audit-logs",
  },
  SUPER_ADMIN: {
    GET_STATS: "/api/v1/superadmin/stats",
    GET_USERS: "/api/v1/superadmin/users",
    GET_LOGS: "/api/v1/superadmin/logs",
  },
  NOTIFICATIONS: {
    GET_ALL: "/api/v1/notifications",
    GET_UNREAD_COUNT: "/api/v1/notifications/unread-count",
    MARK_ALL_READ: "/api/v1/notifications/read-all",
    MARK_READ: (id) => `/api/v1/notifications/${id}/read`,
  },
  USERS: {
    GET_ALL: "/api/v1/users",
  }
};