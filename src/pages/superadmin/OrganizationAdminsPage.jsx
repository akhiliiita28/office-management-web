import { useEffect, useState } from 'react';
import { Shield, CheckCircle2, Lock, Plus, MoreHorizontal, Loader2 } from 'lucide-react';
import { useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import {
  SAPageShell, SAPageHeader, SAStatCard, SAFilterBar, SAFilterSelect, SAStagger,
} from '../../components/superadmin';
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPath';

const OrgCell = ({ name, color }) => (
  <div className="flex items-center gap-2">
    <span className={`h-2 w-2 rounded-full ${color}`} />
    <span className="font-medium text-foreground">{name}</span>
  </div>
);

export default function OrganizationAdminsPage() {
  const { token } = useSelector((state) => state.auth);
  const [admins, setAdmins] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // FETCH REAL DATA
  useEffect(() => {
    const fetchAdmins = async () => {
      try {
        const response = await axiosInstance.get(API_PATHS.ORGANIZATIONS.GET_ADMINS);
        setAdmins(response.data.data.admins);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to fetch admins');
      } finally {
        setIsLoading(false);
      }
    };
    fetchAdmins();
  }, [token]);

  // DYNAMIC STATS based on real data
  const totalAdmins = admins.length;
  const activeAdmins = admins.filter(a => a.is_active).length;
  const lockedAdmins = admins.filter(a => !a.is_active).length;
  const activePercentage = totalAdmins ? Math.round((activeAdmins / totalAdmins) * 100) : 0;

  const stats = [
    { label: 'Total Admins', value: totalAdmins.toString(), subtext: 'Across all organizations', icon: Shield, color: 'blue' },
    { label: 'Active Admins', value: activeAdmins.toString(), subtext: `${activePercentage}% active`, icon: CheckCircle2, color: 'emerald' },
    { label: 'Locked Accounts', value: lockedAdmins.toString(), subtext: 'Require attention', icon: Lock, color: 'rose', trendUp: false },
  ];

  const columns = [
    { label: 'Admin', key: 'admin' },
    { label: 'Organization', key: 'org' },
    { label: 'Email', key: 'email' },
    { label: 'Last Login', key: 'login' },
    { label: 'Status', key: 'status' },
    { label: 'Actions', key: 'actions' },
  ];

  // Map backend response to table format
  const tableData = admins.map(admin => {
    const initials = `${admin.first_name?.[0] || ''}${admin.last_name?.[0] || ''}`.toUpperCase();
    
    return {
      admin: (
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700 dark:bg-blue-900/50 dark:text-blue-400">
            {initials}
          </div>
          <span className="font-semibold text-foreground">{admin.first_name} {admin.last_name}</span>
        </div>
      ),
      org: <OrgCell name={admin.organization?.name || 'Unknown'} color="bg-blue-500" />,
      email: admin.email,
      login: admin.last_login_at ? new Date(admin.last_login_at).toLocaleDateString() : 'Never',
      status: <StatusBadge label={admin.is_active ? "Active" : "Locked"} variant={admin.is_active ? "success" : "danger"} />,
      actions: <button className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"><MoreHorizontal className="h-4 w-4" /></button>,
    };
  });

  return (
    <SAPageShell>
      <SAStagger index={0}>
        <SAPageHeader
          title="Organization Admins"
          subtitle="Manage primary administrators for each tenant organization"
          actions={
            <button className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-blue-700">
              <Plus className="h-4 w-4" /> Add Admin
            </button>
          }
        />
      </SAStagger>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {stats.map((stat, i) => (
          <SAStagger key={stat.label} index={i + 1}>
            <SAStatCard {...stat} />
          </SAStagger>
        ))}
      </div>

      <SAStagger index={4}>
        <SAFilterBar
          placeholder="Search admins or organizations..."
          filters={
            <SAFilterSelect>
              <option>All Status</option>
              <option>Active</option>
              <option>Locked</option>
            </SAFilterSelect>
          }
        />
      </SAStagger>

      <SAStagger index={5}>
        {isLoading ? (
          <div className="flex justify-center p-8"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>
        ) : (
          <DataTable columns={columns} data={tableData} stickyFirstColumn />
        )}
      </SAStagger>
    </SAPageShell>
  );
}