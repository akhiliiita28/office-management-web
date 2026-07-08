import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Layouts & Guards
import AuthLayout from '../layouts/AuthLayout';
import DashboardLayout from '../layouts/DashboardLayout';

// Auth Pages
import LoginPage from '../pages/auth/LoginPage';

// Dashboard & Role Pages
import DashboardPage from '../pages/dashboard/DashboardPage';
import TeamRequestsPage from '../pages/requests/TeamRequestsPage';
import NewRequestPage from '../pages/requests/NewRequestPage';
import ProfilePage from '../pages/profile/ProfilePage';

// HR Pages
import HRDashboardPage from "../pages/hr/HRDashboard"
import EmployeesPage from '../pages/hr/EmployeesPage';
import AnalyticsPage from '../pages/hr/AnalyticsPage';
import AuditLogsPage from '../pages/hr/AuditLogsPage';

// Super Admin Pages
import SADashboardPage from '@/pages/superadmin/DashboardPage';
import AllOrganizationsPage from '@/pages/superadmin/AllOrganizationsPage';
import CreateOrganizationPage from '@/pages/superadmin/CreateOrganizationPage';
import OrganizationAdminsPage from '@/pages/superadmin/OrganizationAdminsPage.jsx';
import PlatformUsersPage from '@/pages/superadmin/PlatformUsersPage';
import SAAuditLogsPage from '@/pages/superadmin/AuditLogsPage';

// ==========================================
// ORGANIZATION ADMIN PAGES
// ==========================================

import { AdminDashboardPage } from '../pages/admin/AdminDashboard';
import { OrganizationPage } from '../pages/admin/OrganizationPage';
import { RequestConfigPage } from '../pages/admin/RequestConfigPage';
import { MonitoringPage } from '../pages/admin/MonitoringPage';
import { AuditLogPage } from '../pages/admin/AuditLogPage';
import InboxPage from '../pages/admin/InboxPage';

export const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Authentication Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>

        {/* Protected Routes (Must be logged in) */}
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />

          {/* Universal Inbox available to anyone with approval rights */}
          <Route path="/inbox" element={<TeamRequestsPage />} />

          {/* Employee/Reporting Manager Routes */}
          <Route path="/requests/new" element={<NewRequestPage />} />
          <Route path="/profile" element={<ProfilePage />} />

          {/* HR Manager Routes */}
          <Route path="/hr/dashboard" element={<HRDashboardPage />} />
          <Route path="/hr/approvals" element={<InboxPage />} />
          <Route path="/hr/employees" element={<EmployeesPage />} />
          <Route path="/hr/analytics" element={<AnalyticsPage />} />
          <Route path="/hr/logs" element={<AuditLogsPage />} />
          <Route path="/hr/profile" element={<ProfilePage />} />

          {/* ========================================== */}
          {/* ORGANIZATION ADMIN ROUTES */}
          {/* ========================================== */}
          <Route path="/admin" >
            {/* Base route loads the Dashboard */}
            <Route index element={<AdminDashboardPage />} />

            {/* Operational Routes */}
            <Route path="inbox" element={<InboxPage />} />
            <Route path="monitoring" element={<MonitoringPage />} />

            {/* Management Routes */}
            <Route path="organization" element={<OrganizationPage />} />
            <Route path="users" element={<EmployeesPage />} />

            {/* System & Config Routes */}
            <Route path="request-config" element={<RequestConfigPage />} />
            <Route path="audit-logs" element={<AuditLogPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          {/* Department Admin Routes */}
          <Route path="/dept/approvals" element={<InboxPage />} />
          <Route path="/dept/employees" element={<EmployeesPage />} />
          <Route path="/dept/profile" element={<ProfilePage />} />

          {/* Super Admin Routes */}
          <Route path="/superadmin/dashboard" element={<SADashboardPage />} />
          <Route path="/superadmin/organizations" element={<AllOrganizationsPage />} />
          <Route path="/superadmin/organizations/create" element={<CreateOrganizationPage />} />
          <Route path="/superadmin/organizations/admins" element={<OrganizationAdminsPage />} />
          <Route path="/superadmin/users" element={<PlatformUsersPage />} />
          <Route path="/superadmin/logs" element={<SAAuditLogsPage />} />

          {/* Default fallback */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Route>

        {/* Catch-all for unknown URLs */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
};
