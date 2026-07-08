import { useState } from 'react';
import { Eye, Check, X, Download, Plus, Search, Monitor } from 'lucide-react';
import DataTable from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';

export default function WFHRequestsList() {
  const [activeTab, setActiveTab] = useState('All');
  const tabs = ['All', 'Pending HR', 'Pending Manager', 'Overdue', 'Approved', 'Rejected'];

  // Helper for Period Type Badges
  const PeriodBadge = ({ type }) => {
    const styles = {
      'Recurring Weekly': 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400',
      'One-time': 'bg-gray-100 text-gray-600 dark:bg-slate-700 dark:text-slate-300',
      'Recurring Bi-weekly': 'bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400',
    };
    return <span className={`px-2.5 py-1 rounded text-xs font-semibold ${styles[type]}`}>{type}</span>;
  };

  const columns = [
    { label: 'ID', key: 'id' },
    { label: 'Employee', key: 'employee' },
    { label: 'Dept', key: 'dept' },
    { label: 'Period Type', key: 'period' },
    { label: 'Start', key: 'start' },
    { label: 'End', key: 'end' },
    { label: 'Days/Wk', key: 'days' },
    { label: 'Pattern', key: 'pattern' },
    { label: 'Reason', key: 'reason' },
    { label: 'Mgr Status', key: 'mgrStatus' },
    { label: 'Status', key: 'status' },
    { label: 'Actions', key: 'actions' },
  ];

  const data = [
    {
      id: <span className="text-blue-600 dark:text-blue-400 font-medium">WFH-1201</span>,
      employee: (
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-full bg-gray-100 dark:bg-slate-800 flex items-center justify-center text-xs font-bold text-gray-600 dark:text-slate-300">DP</span>
          <span className="font-medium text-gray-900 dark:text-white whitespace-nowrap">David Park</span>
        </div>
      ),
      dept: 'Engineering',
      period: <PeriodBadge type="Recurring Weekly" />,
      start: 'Jun 15, 2026',
      end: 'Jun 19, 2026',
      days: <span className="font-bold text-gray-900 dark:text-white">5</span>,
      pattern: <span className="text-gray-600 dark:text-slate-400">Mon-Fri</span>,
      reason: <span className="text-gray-500 dark:text-slate-400 truncate max-w-[120px] block">Focus work on architecture...</span>,
      mgrStatus: <span className="text-amber-600 dark:text-amber-400 text-sm font-medium">Pending</span>,
      status: <StatusBadge label="Pending Manager" variant="info" />,
      actions: (
        <div className="flex gap-1">
          <button className="p-1.5 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 bg-gray-50 dark:bg-slate-800 rounded transition-colors"><Eye className="w-4 h-4" /></button>
        </div>
      )
    },
    // ... add more mock data based on design
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Work From Home Requests</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">All WFH requests</p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { num: '8', label: 'Total WFH Requests', color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-500/10' },
          { num: '89', label: 'Active WFH Today', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
          { num: '4', label: 'Recurring Arrangements', color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-500/10' },
          { num: '4', label: 'Pending Review', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-500/10' },
        ].map((stat, i) => (
          <div key={i} className="bg-white dark:bg-[#1e293b] p-5 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm flex flex-col justify-between">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-4 ${stat.bg}`}>
              <Monitor className={`w-4 h-4 ${stat.color}`} />
            </div>
            <div>
              <h3 className={`text-3xl font-bold ${stat.color}`}>{stat.num}</h3>
              <p className="text-xs font-medium text-gray-500 dark:text-slate-400 mt-1">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Toolbar & Tabs */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 bg-white dark:bg-[#1e293b] p-2 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm">
        <div className="flex flex-wrap space-x-1 p-1">
          {tabs.map((tab) => (
            <button 
              key={tab} 
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === tab ? 'bg-blue-900 text-white dark:bg-blue-600' : 'text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800'}`}
            >
              {tab}
            </button>
          ))}
        </div>
        
        <div className="flex flex-wrap items-center gap-2 px-2 pb-1 xl:pb-0 w-full xl:w-auto">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search..." className="w-full pl-9 pr-4 py-2 bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-slate-600 rounded-lg text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
          <button className="flex items-center gap-2 bg-blue-900 dark:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-800 dark:hover:bg-blue-700 transition-colors whitespace-nowrap">
            <Plus className="w-4 h-4" /> New WFH Request
          </button>
          <button className="flex items-center gap-2 bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-slate-600 text-gray-700 dark:text-slate-300 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
            <Download className="w-4 h-4" /> Export
          </button>
        </div>
      </div>

      <DataTable columns={columns} data={data} />
    </div>
  );
}