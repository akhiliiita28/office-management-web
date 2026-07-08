import { NavLink } from 'react-router-dom';
import { ChevronRight, LogOut, Building } from 'lucide-react';

export default function Sidebar({ menuItems, user, onLogout, organizationName,navLabel = 'Main Navigation' }) {
  return (
    <aside className="w-[260px] bg-white dark:bg-[#1e293b] border-r border-gray-200 dark:border-transparent text-gray-700 dark:text-slate-300 hidden md:flex flex-col h-full shadow-xl z-10 shrink-0 transition-colors duration-200">
      
      {/* App Logo/Header */}
      <div className="h-20 flex items-center px-6 shrink-0 mt-2">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 text-white p-2 rounded-lg flex items-center justify-center w-9 h-9 shadow-sm">
            <Building className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-gray-900 dark:text-white leading-tight tracking-wide">
             {user?.organization?.name || "HRManager"}
              </span>
            <span className="text-[11px] text-gray-500 dark:text-slate-400">
             {organizationName}
              </span>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto py-4 space-y-1 w-full">
        <div className="px-6 mb-3">
          <p className="text-[10px] font-bold text-gray-400 dark:text-slate-500 tracking-wider uppercase">{navLabel}</p>
        </div>

        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center justify-between px-6 py-3 text-sm transition-all duration-200 border-l-4 ${
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-900/40 border-blue-600 dark:border-blue-500 text-blue-700 dark:text-white font-medium'
                    : 'border-transparent text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-slate-200'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3">
                    <Icon className={`w-5 h-5 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400 dark:text-slate-500'}`} />
                    <span>{item.name}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {/* Notification Badge */}
                    {item.badge && (
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isActive 
                          ? 'bg-amber-500 text-white' 
                          : 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-500'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                    {/* Active Chevron Indicator */}
                    {isActive && <ChevronRight className="w-4 h-4 text-blue-600 dark:text-blue-400" />}
                  </div>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User Profile Footer */}
      <div className="p-4 bg-gray-50 dark:bg-[#0f172a]/50 shrink-0 m-4 rounded-xl border border-gray-200 dark:border-slate-700/50 transition-colors">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
              {user?.initials}
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900 dark:text-white leading-tight">{user?.first_name} {user?.last_name}</p>
              <p className="text-[11px] text-gray-500 dark:text-slate-400 mt-0.5">{user?.role}</p>
            </div>
          </div>
          
          <button 
            onClick={onLogout}
            className="text-gray-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-slate-800"
            title="Log out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}