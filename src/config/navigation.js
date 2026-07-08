import {
  LayoutDashboard,
  Calendar,
  Monitor,
  BarChart2,
  Users,
  ClipboardList,
  Bell,
  User,
  FileText,
  Shield,
  Settings,
  Building2,
  GitMerge,
  Plus,
  Inbox, 
  Activity,
  Settings2,
  ShieldCheck
} from 'lucide-react';


// 1. Normal Employee Menu (No Team Requests)
export const EMPLOYEE_MENU = [
  { name: 'My Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'New Request', path: '/requests/new', icon: ClipboardList },
  // { name: 'Notifications', path: '/notifications', icon: Bell },
  { name: 'Profile', path: '/profile', icon: User },
];

// 2. Reporting Manager Menu (Includes Team Requests)
export const REPORTING_MANAGER_MENU = [
  { name: 'My Dashboard', path: '/dashboard', icon: LayoutDashboard },
  // { name: 'Team Requests', path: '/team-requests', icon: Users, badge: 3 },
  { name: 'Team Requests', path: '/inbox', icon: Users },
  { name: 'New Request', path: '/requests/new', icon: ClipboardList },
  // { name: 'Notifications', path: '/notifications', icon: Bell },
  { name: 'Profile', path: '/profile', icon: User },
];
export const HR_MANAGER_MENU = [
  { name: 'Dashboard', path: '/hr/dashboard', icon: LayoutDashboard },
  { name: 'Approval Queue', path: '/hr/approvals', icon: ClipboardList, badge: 14 },
  // { name: 'Leave Requests', path: '/hr/leaves', icon: Calendar },
  // { name: 'WFH Requests', path: '/hr/wfh', icon: Monitor },
  { name: 'Employees', path: '/hr/employees', icon: Users },
  { name: 'Analytics', path: '/hr/analytics', icon: BarChart2 },
  // { name: 'Reports', path: '/hr/reports', icon: FileText },
  { name: 'Audit Logs', path: '/hr/logs', icon: Shield },
  // { name: 'Settings', path: '/hr/settings', icon: Settings },
  { name: 'Profile', path: '/hr/profile', icon: User },
];

export const SUPER_ADMIN_MENU = [
  { name: 'Dashboard', path: '/superadmin/dashboard', icon: LayoutDashboard },

  // Flattened the organization links so the Sidebar doesn't crash on undefined paths
  { name: 'All Organizations', path: '/superadmin/organizations', icon: Building2 },
  { name: 'Create Organization', path: '/superadmin/organizations/create', icon: Plus },
  { name: 'Organization Admins', path: '/superadmin/organizations/admins', icon: Users },

  { name: 'User Management', path: '/superadmin/users', icon: Users },


  { name: 'Audit Logs', path: '/superadmin/logs', icon: Shield },

];

export const ORG_ADMIN_MENU = [
  { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
  { name: 'Inbox', path: '/admin/inbox', icon: Inbox },
  { name: 'Monitoring', path: '/admin/monitoring', icon: Activity },
  { name: 'Organization', path: '/admin/organization', icon: Building2 },
  { name: 'Users & Roles', path: '/admin/users', icon: Users },
  { name: 'Request Config', path: '/admin/request-config', icon: Settings2 },
  { name: 'Audit Logs', path: '/admin/audit-logs', icon: ShieldCheck },
  { name: 'Profile', path: '/admin/profile', icon: User },
];

export const DEPT_ADMIN_MENU = [
  { name: 'My Dashboard', path: '/dashboard', icon: LayoutDashboard }, 
  { name: 'Dept Approvals', path: '/dept/approvals', icon: ClipboardList, badge: 2 },
  { name: 'My Department', path: '/dept/employees', icon: Users },
  { name: 'Notifications', path: '/notifications', icon: Bell },
  { name: 'Profile', path: '/dept/profile', icon: User },
];