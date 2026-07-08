import React from 'react';
import { ShieldCheck, Search, Filter, Download, Calendar } from 'lucide-react';
import StatsCard from '../../components/common/StatsCard';
import AlertBanner from '../../components/common/AlertBanner';
import StatusBadge from '../../components/common/StatusBadge';
import ExpandableDataTable from '../../components/common/ExpandableDataTable';

export default function AuditLogsPage() {
  const columns = [
    { label: 'Timestamp', key: 'time' },
    { label: 'Actor', key: 'actor' },
    { label: 'Action', key: 'action' },
    { label: 'Entity', key: 'entity' },
    { label: 'Target', key: 'target' },
    { label: 'Severity', key: 'severity' },
  ];

  const data = [
    {
      id: 'log-1',
      time: <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500"></div>Jun 12, 2026 · 09:42 AM</span>,
      actor: <div><p className="font-semibold text-gray-900 dark:text-white">Sarah Mitchell</p><p className="text-xs text-gray-500">HR Manager</p></div>,
      action: <span className="font-semibold text-emerald-600 dark:text-emerald-400">Approved</span>,
      entity: 'Leave Request LV-3041',
      target: 'Emily Chen',
      severity: <StatusBadge label="INFO" variant="info" />,
      expandedContent: (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
          <div><p className="text-gray-500 dark:text-slate-400 text-xs mb-1">Audit ID</p><p className="font-mono text-gray-900 dark:text-white font-medium">AUD-9801</p></div>
          <div><p className="text-gray-500 dark:text-slate-400 text-xs mb-1">IP Address</p><p className="font-mono text-gray-900 dark:text-white font-medium">10.0.0.42</p></div>
          <div><p className="text-gray-500 dark:text-slate-400 text-xs mb-1">Session ID</p><p className="font-mono text-gray-900 dark:text-white font-medium">SES-1128</p></div>
          <div className="md:col-span-3"><p className="text-gray-500 dark:text-slate-400 text-xs mb-1">Detail</p><p className="text-gray-900 dark:text-white bg-white dark:bg-slate-900 p-3 rounded-lg border border-gray-200 dark:border-slate-700">Annual Leave (5 days) Jun 16-20 approved after policy validation passed.</p></div>
        </div>
      )
    },
    {
      id: 'log-2',
      time: <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-rose-500"></div>Jun 12, 2026 · 08:58 AM</span>,
      actor: <div><p className="font-semibold text-gray-900 dark:text-white">Karen Lee</p><p className="text-xs text-gray-500">Reporting Manager</p></div>,
      action: <span className="font-semibold text-rose-600 dark:text-rose-400">Rejected</span>,
      entity: 'Leave Request LV-3044',
      target: 'Carlos Mendez',
      severity: <StatusBadge label="WARNING" variant="warning" />,
      expandedContent: <div className="p-4 text-sm text-gray-500">Row expansion details placeholder.</div>
    }
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Audit Logs</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Compliance and activity trail</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatsCard title="Total Events Today" value="10" icon={ShieldCheck} colorClass="text-blue-600 dark:text-blue-400" />
        <StatsCard title="Critical Events" value="2" icon={ShieldCheck} colorClass="text-rose-600 dark:text-rose-400" />
        <StatsCard title="Policy Overrides" value="1" icon={ShieldCheck} colorClass="text-amber-600 dark:text-amber-400" />
      </div>

      <div className="flex flex-col md:flex-row justify-between gap-4 bg-white dark:bg-[#1e293b] p-3 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm">
        <div className="flex flex-1 gap-2">
          <div className="relative max-w-sm w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search actor, entity, target..." className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <select className="bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg px-4 py-2 text-sm text-gray-700 dark:text-slate-300 focus:outline-none">
            <option>All Types</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg text-sm font-medium text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
            <Calendar className="w-4 h-4" /> Date Range
          </button>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-slate-600 rounded-lg text-sm font-medium text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
            <Download className="w-4 h-4" /> Export Logs
          </button>
        </div>
      </div>

      <ExpandableDataTable columns={columns} data={data} />
    </div>
  );
}