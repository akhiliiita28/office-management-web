import { useState } from 'react';
import { Info, Calendar, BarChart2, Users, Clock, Shield, FileText, Download, ChevronRight } from 'lucide-react';
import AlertBanner from '../../components/common/AlertBanner';
import ToggleSwitch from '../../components/common/ToggleSwitch';

export default function ReportsPage() {
  const [scheduled, setScheduled] = useState({ head: true, leave: true, wfh: true, sla: false });
  const tabs = ['All', 'Leave', 'WFH', 'Workforce', 'Compliance', 'Audit'];

  const templates = [
    { icon: Calendar, title: 'Monthly Leave Summary', desc: 'Leave requests, approval rates, department breakdown', tag: 'Leave', format: 'XLSX', date: 'Jun 01, 2026', color: 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-500/10' },
    { icon: BarChart2, title: 'WFH Utilization Report', desc: 'Remote working trends, per-department WFH rates', tag: 'WFH', format: 'PDF', date: 'Jun 01, 2026', color: 'text-purple-600 bg-purple-50 dark:text-purple-400 dark:bg-purple-500/10' },
    { icon: Users, title: 'Headcount & Availability', desc: 'Real-time headcount, leave & WFH overlay', tag: 'Workforce', format: 'XLSX', date: 'Jun 11, 2026', color: 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-500/10' },
    { icon: Clock, title: 'Approval SLA Report', desc: 'Average approval time, SLA breach analysis', tag: 'Compliance', format: 'PDF', date: 'Jun 07, 2026', color: 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-500/10' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Reports</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Export and schedule reports</p>
      </div>

      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/50 p-4 rounded-xl">
        <div className="flex items-center gap-3 text-blue-800 dark:text-blue-300 text-sm">
          <Info className="w-5 h-5 shrink-0 text-blue-600 dark:text-blue-400" />
          <p><strong className="font-bold">3 reports</strong> are scheduled to run tonight at 00:00 AM — Headcount, Leave Summary, HR Activity Log.</p>
        </div>
        <button className="px-4 py-2 bg-white dark:bg-[#1e293b] border border-blue-200 dark:border-blue-700 text-blue-600 dark:text-blue-400 text-sm font-semibold rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/40 transition-colors">
          Manage Schedule
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* LEFT COLUMN: Templates */}
        <div className="xl:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-200 dark:border-slate-700 pb-4">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Report Templates</h2>
            <div className="flex space-x-1 bg-white dark:bg-[#1e293b] p-1 rounded-lg border border-gray-200 dark:border-slate-700">
              {tabs.map((tab, i) => (
                <button key={tab} className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${i === 0 ? 'bg-slate-800 text-white dark:bg-blue-600' : 'text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800'}`}>
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {templates.map((tpl, i) => (
              <div key={i} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 bg-white dark:bg-[#1e293b] border border-gray-200 dark:border-slate-700 rounded-xl shadow-sm hover:shadow-md transition-shadow group">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl ${tpl.color}`}>
                    <tpl.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{tpl.title}</h3>
                    <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">{tpl.desc}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs">
                      <span className="font-semibold text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded uppercase">{tpl.tag}</span>
                      <span className="text-gray-400 dark:text-slate-500">Last run: {tpl.date}</span>
                      <span className="text-gray-400 dark:text-slate-500 font-mono">{tpl.format}</span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 sm:mt-0 flex gap-2 w-full sm:w-auto">
                  <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 dark:bg-blue-600 dark:hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors shadow-sm">
                    Generate <ChevronRight className="w-4 h-4" />
                  </button>
                  <button className="p-2.5 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-400 rounded-lg hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN: Runs & Schedules */}
        <div className="space-y-8">
          {/* Recent Runs */}
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-200 dark:border-slate-700 pb-4 mb-4">Recent Report Runs</h2>
            <div className="space-y-3">
              {[1, 2].map((_, i) => (
                <div key={i} className="p-4 bg-white dark:bg-[#1e293b] border border-gray-200 dark:border-slate-700 rounded-xl shadow-sm">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="text-sm font-bold text-gray-900 dark:text-white">Monthly Leave Summary</h4>
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-full uppercase">Ready</span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-slate-400">Jun 01, 2026 09:00 AM</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400 mb-3">by Sarah Mitchell</p>
                  <div className="flex justify-between items-center pt-3 border-t border-gray-100 dark:border-slate-700/50">
                    <span className="text-xs font-mono text-gray-400 dark:text-slate-500">XLSX · 142 KB</span>
                    <button className="text-xs font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1 hover:text-blue-800 dark:hover:text-blue-300 transition-colors">
                      <Download className="w-3 h-3" /> Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Scheduled Jobs */}
          <div className="bg-gray-50 dark:bg-slate-800/50 p-5 rounded-xl border border-gray-200 dark:border-slate-700">
            <h2 className="text-sm font-bold text-gray-900 dark:text-white mb-4">Scheduled Jobs</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">Headcount Report</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400">Daily · 08:45 AM</p>
                </div>
                <ToggleSwitch checked={scheduled.head} onChange={(val) => setScheduled({...scheduled, head: val})} />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">Monthly Leave Summary</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400">Monthly · 1st day 09:00 AM</p>
                </div>
                <ToggleSwitch checked={scheduled.leave} onChange={(val) => setScheduled({...scheduled, leave: val})} />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">SLA Report</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400">Weekly · Monday 07:00 AM</p>
                </div>
                <ToggleSwitch checked={scheduled.sla} onChange={(val) => setScheduled({...scheduled, sla: val})} />
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}