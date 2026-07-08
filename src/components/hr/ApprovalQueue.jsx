import { Eye, Check, X, Filter, Download } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';

export default function ApprovalQueuePage() {
  const tabs = ['All', 'Pending HR', 'Overdue', 'Approved', 'Rejected'];
  
  const columns = [
    { label: 'Request ID', key: 'id' },
    { label: 'Employee', key: 'employee' },
    { label: 'Request Type', key: 'type' },
    { label: 'Priority', key: 'priority' },
    { label: 'Status', key: 'status' },
    { label: 'Actions', key: 'actions' },
  ];

  const data = [
    {
      id: <span className="text-blue-600 dark:text-blue-400 font-medium">REQ-2841</span>,
      employee: (
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-full bg-gray-100 dark:bg-slate-800 flex items-center justify-center text-xs font-bold text-gray-600 dark:text-slate-300">EC</span>
          <span className="font-medium text-gray-900 dark:text-white">Emily Chen</span>
        </div>
      ),
      type: 'Annual Leave',
      priority: <span className="text-xs font-bold text-gray-500 dark:text-slate-400 bg-gray-100 dark:bg-slate-800 px-2 py-1 rounded">NORMAL</span>,
      status: <StatusBadge label="Pending HR" variant="warning" />,
      actions: (
        <div className="flex gap-1">
          <button className="p-1.5 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 bg-gray-50 dark:bg-slate-800 rounded transition-colors"><Eye className="w-4 h-4" /></button>
          <button className="p-1.5 text-emerald-500 hover:text-white hover:bg-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 rounded transition-colors"><Check className="w-4 h-4" /></button>
          <button className="p-1.5 text-rose-500 hover:text-white hover:bg-rose-500 bg-rose-50 dark:bg-rose-500/10 rounded transition-colors"><X className="w-4 h-4" /></button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Approval Queue</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">14 requests pending your review</p>
        </div>
      </div>

      {/* Toolbar & Tabs */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-[#1e293b] p-2 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm transition-colors">
        <div className="flex space-x-1 p-1">
          {tabs.map((tab, i) => (
            <button key={tab} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${i === 0 ? 'bg-blue-900 text-white dark:bg-blue-600' : 'text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800'}`}>
              {tab}
            </button>
          ))}
        </div>
        
        <div className="flex gap-2 px-2 w-full md:w-auto">
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-slate-600 text-gray-700 dark:text-slate-300 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
            <Filter className="w-4 h-4" /> Filters
          </button>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-slate-600 text-gray-700 dark:text-slate-300 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
            <Download className="w-4 h-4" /> Export
          </button>
        </div>
      </div>

      {/* Info Bar */}
      <div className="flex items-center gap-4 text-sm px-2">
        <span className="text-gray-500 dark:text-slate-400">Showing <strong className="text-gray-900 dark:text-white">10</strong> requests</span>
        <span className="text-gray-300 dark:text-slate-600">•</span>
        <span className="text-rose-600 dark:text-rose-400 font-medium">3 overdue</span>
        <span className="text-gray-300 dark:text-slate-600">•</span>
        <span className="text-amber-600 dark:text-amber-400 font-medium">6 pending your action</span>
      </div>

      <DataTable columns={columns} data={data} />
    </div>
  );
}