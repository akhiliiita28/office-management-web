import { useState } from 'react';
import { Eye, Check, X, Download, Plus, Search } from 'lucide-react';
import DataTable from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';

export default function LeaveRequestsList() {
  const [activeTab, setActiveTab] = useState('All');
  const tabs = ['All', 'Pending HR', 'Pending Manager', 'Overdue', 'Approved', 'Rejected'];

  // Helper for Leave Type Badges
  const TypeBadge = ({ type }) => {
    const styles = {
      'Annual Leave': 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400',
      'Sick Leave': 'bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400',
      'Maternity Leave': 'bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400',
      'Paternity Leave': 'bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400',
      'Emergency Leave': 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400',
    };
    return <span className={`px-2.5 py-1 rounded text-xs font-semibold ${styles[type] || 'bg-gray-100 text-gray-600'}`}>{type}</span>;
  };

  const columns = [
    { label: 'ID', key: 'id' },
    { label: 'Employee', key: 'employee' },
    { label: 'Department', key: 'dept' },
    { label: 'Leave Type', key: 'type' },
    { label: 'Start Date', key: 'start' },
    { label: 'End Date', key: 'end' },
    { label: 'Days', key: 'days' },
    { label: 'Balance Left', key: 'balance' },
    { label: 'Manager Status', key: 'mgrStatus' },
    { label: 'Status', key: 'status' },
    { label: 'Actions', key: 'actions' },
  ];

  const data = [
    {
      id: <span className="text-blue-600 dark:text-blue-400 font-medium">LV-3041</span>,
      employee: (
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-full bg-gray-100 dark:bg-slate-800 flex items-center justify-center text-xs font-bold text-gray-600 dark:text-slate-300">EC</span>
          <span className="font-medium text-gray-900 dark:text-white whitespace-nowrap">Emily Chen</span>
        </div>
      ),
      dept: 'Engineering',
      type: <TypeBadge type="Annual Leave" />,
      start: 'Jun 16, 2026',
      end: 'Jun 20, 2026',
      days: <span className="font-bold text-gray-900 dark:text-white">5d</span>,
      balance: <span className="text-emerald-600 dark:text-emerald-400 font-bold">13d</span>,
      mgrStatus: <span className="text-emerald-600 dark:text-emerald-400 text-sm font-medium">Approved</span>,
      status: <StatusBadge label="Pending HR" variant="warning" />,
      actions: (
        <div className="flex gap-1">
          <button className="p-1.5 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 bg-gray-50 dark:bg-slate-800 rounded transition-colors"><Eye className="w-4 h-4" /></button>
          <button className="p-1.5 text-emerald-500 hover:text-white hover:bg-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 rounded transition-colors"><Check className="w-4 h-4" /></button>
          <button className="p-1.5 text-rose-500 hover:text-white hover:bg-rose-500 bg-rose-50 dark:bg-rose-500/10 rounded transition-colors"><X className="w-4 h-4" /></button>
        </div>
      )
    },
    // ... add more mock data based on the design
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Leave Requests</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">All employee leave requests</p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { num: '10', label: 'Total Requests', color: 'text-blue-600 dark:text-blue-400' },
          { num: '3', label: 'Pending HR', color: 'text-amber-600 dark:text-amber-400' },
          { num: '3', label: 'Approved', color: 'text-emerald-600 dark:text-emerald-400' },
          { num: '1', label: 'Rejected', color: 'text-rose-600 dark:text-rose-400' },
          { num: '1', label: 'Overdue', color: 'text-rose-600 dark:text-rose-400' },
        ].map((stat, i) => (
          <div key={i} className="bg-white dark:bg-[#1e293b] p-5 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm">
            <h3 className={`text-3xl font-bold ${stat.color}`}>{stat.num}</h3>
            <p className="text-xs font-medium text-gray-500 dark:text-slate-400 mt-2">{stat.label}</p>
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
          <select className="px-4 py-2 bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-slate-600 rounded-lg text-sm text-gray-700 dark:text-slate-300 outline-none">
            <option>All Types</option>
          </select>
          <button className="flex items-center gap-2 bg-blue-900 dark:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-800 dark:hover:bg-blue-700 transition-colors">
            <Plus className="w-4 h-4" /> New Request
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