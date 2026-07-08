import { Clock, CheckCircle2, XCircle, ArrowRight, Eye, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PersonalDashboard() {
  // Dummy data (Later, this will be fetched via Redux/API based on logged-in user)
  const stats = { pending: 1, approved: 2, rejected: 1 };
  const recentRequests = [
    { id: 'REQ-2024', type: 'Leave', title: 'Annual leave — Jun 20 to Jun 25', date: 'Jun 10, 2026', routedTo: 'HR Department', status: 'PENDING' },
    { id: 'REQ-2023', type: 'WFH', title: 'Work from home — Jun 12, 2026', date: 'Jun 5, 2026', routedTo: 'Dept. Head', status: 'APPROVED' },
    { id: 'REQ-2022', type: 'Training', title: 'React Advanced Patterns — Online', date: 'May 28, 2026', routedTo: 'L&D Department', status: 'APPROVED' },
    { id: 'REQ-2021', type: 'Leave', title: 'Sick leave — May 16 to May 17', date: 'May 15, 2026', routedTo: 'HR Department', status: 'REJECTED' },
  ];

  const getStatusConfig = (status) => {
    switch (status) {
      case 'APPROVED': return { color: 'text-emerald-700', bg: 'bg-emerald-50', icon: CheckCircle2, label: 'Approved' };
      case 'REJECTED': return { color: 'text-rose-700', bg: 'bg-rose-50', icon: XCircle, label: 'Rejected' };
      case 'PENDING': return { color: 'text-amber-700', bg: 'bg-amber-50', icon: Clock, label: 'Pending' };
      default: return { color: 'text-gray-700', bg: 'bg-gray-50', icon: FileText, label: status };
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">My Dashboard</h1>
          <p className="text-sm text-gray-500 mt-2">Track your submitted requests and their statuses.</p>
        </div>
        <Link 
          to="/requests/new" 
          className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm"
        >
          + New Request
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-amber-50/50 border border-amber-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-amber-800 uppercase tracking-wider">Pending</p>
              <h3 className="text-4xl font-bold text-amber-600 mt-2">{stats.pending}</h3>
            </div>
            <div className="p-3 bg-amber-100 rounded-xl"><Clock className="w-6 h-6 text-amber-600" /></div>
          </div>
        </div>

        <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-emerald-800 uppercase tracking-wider">Approved</p>
              <h3 className="text-4xl font-bold text-emerald-600 mt-2">{stats.approved}</h3>
            </div>
            <div className="p-3 bg-emerald-100 rounded-xl"><CheckCircle2 className="w-6 h-6 text-emerald-600" /></div>
          </div>
        </div>

        <div className="bg-rose-50/50 border border-rose-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-rose-800 uppercase tracking-wider">Rejected</p>
              <h3 className="text-4xl font-bold text-rose-600 mt-2">{stats.rejected}</h3>
            </div>
            <div className="p-3 bg-rose-100 rounded-xl"><XCircle className="w-6 h-6 text-rose-600" /></div>
          </div>
        </div>
      </div>

      {/* Request History Section */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Request History</h2>
        </div>
        
        <div className="divide-y divide-gray-100">
          {recentRequests.map((req) => {
            const Status = getStatusConfig(req.status);
            const StatusIcon = Status.icon;
            
            return (
              <div key={req.id} className="p-6 hover:bg-gray-50 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4 group">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-gray-900">{req.type}</span>
                    <span className="text-xs font-mono text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{req.id}</span>
                  </div>
                  <p className="text-sm text-gray-600">{req.title}</p>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-6 md:w-1/2">
                  <div className="text-left md:text-right">
                    <p className="text-sm font-medium text-gray-900">{req.date}</p>
                    <p className="text-xs text-gray-500 flex items-center gap-1 md:justify-end mt-0.5">
                      <ArrowRight className="w-3 h-3" /> {req.routedTo}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${Status.bg} ${Status.color}`}>
                      <StatusIcon className="w-3.5 h-3.5" />
                      {Status.label}
                    </div>
                    <button className="text-gray-400 hover:text-blue-600 transition-colors p-2 rounded-full hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-600">
                      <Eye className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}