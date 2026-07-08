import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import ThemeToggle from '../components/common/ThemeToggle';
import NotificationBell from '../components/common/NotificationBell';
import Sidebar from './Sidebar';
import { REPORTING_MANAGER_MENU, EMPLOYEE_MENU, HR_MANAGER_MENU, SUPER_ADMIN_MENU, ORG_ADMIN_MENU } from '../config/navigation';
import { logout } from '../features/auth/authSlice';

export default function DashboardLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  
  // 1. GRAB REAL USER FROM REDUX (No more MOCK_USERS!)
  const { user: currentUser } = useSelector((state) => state.auth);

  // 2. SECURITY & REDIRECT FIX:
  useEffect(() => {
    // If they bypass login and have no token/user, kick them out
    if (!currentUser) {
      navigate('/login', { replace: true });
      return;
    }

    // Auto-route based on their real backend role
    if (location.pathname === '/dashboard' || location.pathname === '/') {
      if (currentUser.role === 'Super Admin') {
        navigate('/superadmin/dashboard', { replace: true });
      } else if (currentUser.role === 'Organization Admin') {
        navigate('/admin', { replace: true });
      } else if (currentUser.role === 'HR Manager') {
        navigate('/hr/dashboard', { replace: true });
      } else {
        // Fallback for standard employees
        navigate('/dashboard', { replace: true });
      }
    }
  }, [currentUser, location.pathname, navigate]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const getActiveMenu = (role) => {
    switch (role) {
      case 'Super Admin': return SUPER_ADMIN_MENU;
      case 'Organization Admin': return ORG_ADMIN_MENU; 
      case 'HR Manager': return HR_MANAGER_MENU;
      case 'Reporting Manager': return REPORTING_MANAGER_MENU;
      default: return EMPLOYEE_MENU;
    }
  };

  // Prevent rendering the layout if the user is null (avoiding crash while redirecting)
  if (!currentUser) return null;

  const activeMenu = getActiveMenu(currentUser.role);
  
  const getNavLabel = (role) => {
    if (role === 'Super Admin') return 'Platform Admin';
    if (role === 'Organization Admin' || role === 'HR Manager') return 'HR Administration';
    return 'Main Navigation';
  };

  return (
    <div className="flex h-screen bg-[#F8F9FA] dark:bg-slate-900 text-gray-900 dark:text-slate-100 font-sans transition-colors duration-200">
      <Sidebar 
        menuItems={activeMenu} 
        user={currentUser}
        onLogout={handleLogout}
        organizationName={currentUser.organization?.name || "Enterprise HRMS"}
        navLabel={getNavLabel(currentUser.role)}
      />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="flex items-center justify-end gap-4 px-6 py-4 border-b border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors">
            <NotificationBell />
            <ThemeToggle />
        </header>
        <main className="flex-1 overflow-auto p-6 md:p-10">
          <div
            key={location.pathname}
            className="mx-auto w-full animate-in fade-in slide-in-from-bottom-2 duration-300"
          >
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}