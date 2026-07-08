import {
  Calendar, Receipt, Package, UserPlus, Monitor, Globe,
  MoreHorizontal, Copy, Plus, GitMerge, CheckCircle2,
  Building2, Layers,
} from 'lucide-react';
import {
  SAPageShell,
  SAPageHeader,
  SAStagger,
} from '../../components/superadmin';

const TinyBadge = ({ status }) => {
  const isActive = status === 'Active';
  return (
    <span className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
      isActive
        ? 'border border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400'
        : 'border border-gray-200 bg-gray-100 text-gray-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
    }`}>
      {status}
    </span>
  );
};

export default function GlobalWorkflowsPage() {
  const workflows = [
    { title: 'Leave Approval', dept: 'HR', steps: 3, orgs: 248, status: 'Active', icon: Calendar, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-500/10' },
    { title: 'Purchase Approval', dept: 'Finance', steps: 4, orgs: 196, status: 'Active', icon: Receipt, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-500/10' },
    { title: 'Asset Request', dept: 'IT / Facilities', steps: 3, orgs: 184, status: 'Active', icon: Package, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
    { title: 'Recruitment Approval', dept: 'HR', steps: 5, orgs: 122, status: 'Active', icon: UserPlus, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-500/10' },
    { title: 'IT Support Request', dept: 'IT', steps: 2, orgs: 89, status: 'Active', icon: Monitor, color: 'text-sky-600', bg: 'bg-sky-50 dark:bg-sky-500/10' },
    { title: 'Travel Request', dept: 'Operations', steps: 3, orgs: 74, status: 'Draft', icon: Globe, color: 'text-slate-500', bg: 'bg-slate-100 dark:bg-slate-800' },
  ];

  const summaryStats = [
    { label: 'Total Workflows', value: '6', icon: GitMerge, color: 'text-blue-500' },
    { label: 'Active Workflows', value: '5', icon: CheckCircle2, color: 'text-emerald-500' },
    { label: 'Avg. Orgs Using', value: '152', icon: Building2, color: 'text-purple-500' },
    { label: 'Steps Total', value: '20', icon: Layers, color: 'text-amber-500' },
  ];

  return (
    <SAPageShell>
      <SAStagger index={0}>
        <SAPageHeader
          title="Global Workflows"
          subtitle="Reusable workflow templates available to all organizations"
          actions={
            <>
              <button className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-card px-4 py-2 text-sm font-semibold text-foreground shadow-sm transition-colors duration-200 hover:bg-muted dark:border-slate-700 sm:flex-none">
                <Copy className="h-4 w-4" /> Clone
              </button>
              <button className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-blue-700 sm:flex-none">
                <Plus className="h-4 w-4" /> Create Workflow
              </button>
            </>
          }
        />
      </SAStagger>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-3 xl:col-span-2">
          {workflows.map((wf, i) => (
            <SAStagger key={wf.title} index={i + 1} animation="slide-in-from-left-2" delay={50}>
              <div className="group flex items-center justify-between rounded-2xl border border-gray-200 bg-card p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700">
                <div className="flex items-center gap-4">
                  <div className={`rounded-xl p-3 ${wf.bg} ${wf.color}`}>
                    <wf.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="mb-1 flex items-center gap-2">
                      <h3 className="text-base font-bold text-foreground transition-colors duration-200 group-hover:text-blue-600 dark:group-hover:text-blue-400">{wf.title}</h3>
                      <TinyBadge status={wf.status} />
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{wf.dept}</span>
                      <span>•</span>
                      <span>{wf.steps} steps</span>
                      <span>•</span>
                      <span>{wf.orgs} organizations</span>
                    </div>
                  </div>
                </div>
                <button className="rounded-lg p-2 text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground">
                  <MoreHorizontal className="h-5 w-5" />
                </button>
              </div>
            </SAStagger>
          ))}
        </div>

        <div className="space-y-6">
          <SAStagger index={7} animation="slide-in-from-right-4">
            <div className="rounded-2xl border border-gray-200 bg-card p-6 shadow-sm dark:border-slate-700">
              <h3 className="mb-5 text-base font-bold text-foreground">Workflow Summary</h3>
              <div className="space-y-4">
                {summaryStats.map((stat) => (
                  <div key={stat.label} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <stat.icon className={`h-4 w-4 ${stat.color}`} />
                      <span className="text-sm text-muted-foreground">{stat.label}</span>
                    </div>
                    <span className="font-bold text-foreground">{stat.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </SAStagger>

          <SAStagger index={8} animation="slide-in-from-right-4">
            <div className="rounded-2xl border border-gray-200 bg-card p-6 shadow-sm dark:border-slate-700">
              <h3 className="mb-5 text-base font-bold text-foreground">Most Used</h3>
              <div className="space-y-4">
                {workflows.filter((w) => w.status === 'Active').slice(0, 4).map((wf) => (
                  <div key={wf.title} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <wf.icon className={`h-4 w-4 ${wf.color}`} />
                      <span className="text-sm font-medium text-foreground">{wf.title}</span>
                    </div>
                    <span className="text-xs font-medium text-muted-foreground">{wf.orgs} orgs</span>
                  </div>
                ))}
              </div>
            </div>
          </SAStagger>
        </div>
      </div>
    </SAPageShell>
  );
}
