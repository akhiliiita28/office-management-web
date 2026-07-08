import { useEffect, useState } from 'react';
import { Building2, CheckCircle2, XCircle, Clock, Download, Plus, MoreHorizontal, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux'; // ADDED
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import { toast } from 'react-hot-toast';

import { SAPageShell, SAPageHeader, SAStatCard, SAFilterBar, SAFilterSelect, SAStagger } from '../../components/superadmin';
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPath';

export default function AllOrganizationsPage() {
  const navigate = useNavigate();
  const { token } = useSelector((state) => state.auth); // ADDED
  const [orgs, setOrgs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // FETCH REAL DATA
  useEffect(() => {
    const fetchOrgs = async () => {
      try {
        const response = await axiosInstance.get(API_PATHS.ORGANIZATIONS.GET_ALL);
        setOrgs(response.data.data.organizations);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to load organizations');
      } finally {
        setIsLoading(false);
      }
    };
    fetchOrgs();
  }, [token]);

  const stats = [
    { label: 'Total Organizations', value: orgs.length.toString(), subtext: 'All tenants', icon: Building2, color: 'blue' },
    { label: 'Active', value: orgs.filter(o => o.is_active).length.toString(), subtext: 'Healthy tenants', icon: CheckCircle2, color: 'emerald' },
    { label: 'Suspended', value: orgs.filter(o => !o.is_active).length.toString(), subtext: 'Require review', icon: XCircle, color: 'rose', trendUp: false },
  ];

  const columns = [
    { label: 'Organization', key: 'org' },
    { label: 'Plan', key: 'plan' },
    { label: 'Status', key: 'status' },
    { label: 'Created', key: 'created' },
    { label: 'Actions', key: 'actions' },
  ];

  // Map backend response to table format
  const tableData = orgs.map((org) => ({
    org: (
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-xs font-bold text-white">
          {org.name.substring(0, 2).toUpperCase()}
        </div>
        <div>
          <p className="font-semibold text-foreground">{org.name}</p>
          <p className="text-xs text-muted-foreground">ID #{org.id.split('-')[0]}</p>
        </div>
      </div>
    ),
    plan: <span className="rounded-full border border-blue-100 bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700">{org.subscription_plan || 'Enterprise'}</span>,
    status: <StatusBadge label={org.is_active ? "Active" : "Suspended"} variant={org.is_active ? "success" : "danger"} />,
    created: new Date(org.created_at).toLocaleDateString(),
    actions: <button className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-muted"><MoreHorizontal className="h-4 w-4" /></button>,
  }));

  return (
    <SAPageShell>
      <SAStagger index={0}>
        <SAPageHeader
          title="All Organizations"
          subtitle="Manage all tenant organizations on the platform"
          actions={
            <button onClick={() => navigate('/superadmin/organizations/create')} className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-blue-700">
              <Plus className="h-4 w-4" /> Create Organization
            </button>
          }
        />
      </SAStagger>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat, i) => (
          <SAStagger key={stat.label} index={i + 1}>
            <SAStatCard {...stat} trendUp={stat.trendUp ?? true} />
          </SAStagger>
        ))}
      </div>

      <SAStagger index={5}>
        <SAFilterBar placeholder="Search organizations..." filters={<><SAFilterSelect><option>All Status</option></SAFilterSelect></>} />
      </SAStagger>

      <SAStagger index={6}>
        {isLoading ? (
          <div className="flex justify-center p-8"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>
        ) : (
          <DataTable columns={columns} data={tableData} stickyFirstColumn />
        )}
      </SAStagger>
    </SAPageShell>
  );
}