import { Bell, AlertCircle, CheckCircle2, Forward, XCircle, Check } from 'lucide-react';

export default function NotificationsList() {
  // Dummy data matching your mockup
  const notifications = [
    { id: 1, type: 'info', text: 'Priya Sharma submitted a new Leave request (REQ-3045)', time: '2 hours ago', isRead: false },
    { id: 2, type: 'warning', text: 'Reminder: REQ-3044 from David Chen has been pending for 2 days', time: '4 hours ago', isRead: false },
    { id: 3, type: 'success', text: 'Your WFH request (REQ-2023) has been approved by Department Head', time: 'Jun 11, 2026', isRead: false },
    { id: 4, type: 'info', text: 'Sara Al-Rashid submitted a Training request (REQ-3043)', time: 'Jun 9, 2026', isRead: true },
    { id: 5, type: 'forward', text: 'REQ-3040 from Priya Sharma was forwarded to VP Engineering', time: 'Jun 4, 2026', isRead: true },
    { id: 6, type: 'error', text: 'Your Leave request (REQ-2021) was rejected by HR Department', time: 'May 16, 2026', isRead: true },
  ];

  const getIconConfig = (type) => {
    switch (type) {
      case 'warning': return { icon: AlertCircle, color: 'text-amber-600', bg: 'bg-amber-50' };
      case 'success': return { icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' };
      case 'error': return { icon: XCircle, color: 'text-rose-600', bg: 'bg-rose-50' };
      case 'forward': return { icon: Forward, color: 'text-purple-600', bg: 'bg-purple-50' };
      default: return { icon: Bell, color: 'text-blue-600', bg: 'bg-blue-50' };
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Notifications</h1>
          <p className="text-sm text-gray-500 mt-2">3 unread notifications</p>
        </div>
        <button className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors">
          <Check className="w-4 h-4" /> Mark all read
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="divide-y divide-gray-100">
          {notifications.map((notif) => {
            const { icon: Icon, color, bg } = getIconConfig(notif.type);
            return (
              <div key={notif.id} className={`p-5 flex gap-4 hover:bg-gray-50 transition-colors ${!notif.isRead ? 'bg-blue-50/10' : ''}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${bg} ${color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${!notif.isRead ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>
                    {notif.text}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{notif.time}</p>
                </div>
                {!notif.isRead && (
                  <div className="w-2.5 h-2.5 bg-blue-600 rounded-full shrink-0 mt-1.5"></div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}