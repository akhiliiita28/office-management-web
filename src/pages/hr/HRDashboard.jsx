import React, { useEffect, useState } from "react";
import { Users, Clock, CheckCircle2, AlertTriangle, Monitor, Calendar, UserX, Loader2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPath';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];

export default function HRDashboardPage() {
  const { token } = useSelector((state) => state.auth);
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await axiosInstance.get(API_PATHS.HR.DASHBOARD);
        setData(res.data.data);
      } catch (error) { toast.error(error.response?.data?.message || "Failed to load HR Dashboard"); } 
      finally { setIsLoading(false); }
    };
    fetchDashboard();
  }, [token]);

  if (isLoading) return <div className="flex justify-center p-10"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  const topCards = [
    { label: "Pending Approvals", value: data?.topCards?.pendingApprovals || 0, icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Employees on Leave", value: data?.topCards?.employeesOnLeave || 0, icon: Calendar, color: "text-rose-600", bg: "bg-rose-50" },
    { label: "WFH Today", value: data?.topCards?.wfhToday || 0, icon: Monitor, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Overdue Requests", value: data?.topCards?.overdueRequests || 0, icon: AlertTriangle, color: "text-red-600", bg: "bg-red-50" },
    { label: "Approved Today", value: data?.topCards?.approvedToday || 0, icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "Absent Today", value: data?.topCards?.absentToday || 0, icon: UserX, color: "text-slate-600", bg: "bg-slate-100" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">HR Operations Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Daily overview of workforce availability and pending actions.</p>
      </div>

      {/* TOP CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {topCards.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label} className="border shadow-sm">
            <CardContent className="p-4 text-center flex flex-col items-center justify-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-3 ${bg} ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-2xl font-bold text-foreground">{value}</h3>
              <p className="text-[10px] font-mono text-muted-foreground tracking-wider mt-1 uppercase">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* MIDDLE CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Department Availability (Today)</CardTitle>
          </CardHeader>
          <CardContent>
            {(data?.deptAvailability?.length > 0) ? (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={data.deptAvailability} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="present" name="Present" stackId="a" fill="#10B981" barSize={32} />
                  <Bar dataKey="wfh" name="WFH" stackId="a" fill="#3B82F6" />
                  <Bar dataKey="leave" name="On Leave" stackId="a" fill="#EF4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[240px] flex items-center justify-center text-sm text-muted-foreground">No department data available.</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Leave Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            {(data?.leaveDistribution?.length > 0) ? (
              <>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={data.leaveDistribution} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" stroke="none">
                      {data.leaveDistribution.map((entry, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-4 space-y-2 max-h-[80px] overflow-y-auto px-2">
                  {data.leaveDistribution.map((entry, i) => (
                    <div key={entry.name} className="flex items-center justify-between text-xs font-mono">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                        <span className="text-muted-foreground">{entry.name}</span>
                      </div>
                      <span className="font-medium text-foreground">{entry.value}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-[240px] flex items-center justify-center text-sm text-muted-foreground">No active leaves today.</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* BOTTOM SECTION */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Leave & WFH Trend (6 Months)</CardTitle>
          </CardHeader>
          <CardContent>
             {(data?.leaveTrend?.length > 0) ? (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={data.leaveTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line type="monotone" dataKey="leave" name="Leave Requests" stroke="#EF4444" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="wfh" name="WFH Requests" stroke="#3B82F6" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
             ) : (
               <div className="h-[200px] flex items-center justify-center text-sm text-muted-foreground">No historical data.</div>
             )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 border-b border-border mb-4">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" /> Action Items
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h4 className="text-xs font-mono text-muted-foreground mb-3">PROBATIONS ENDING SOON (30 DAYS)</h4>
              <div className="space-y-3">
                {data?.probationsEnding?.length === 0 && <p className="text-xs text-muted-foreground">No probations ending soon.</p>}
                {data?.probationsEnding?.map(p => (
                  <div key={p.id} className="flex justify-between items-center text-sm">
                    <div>
                      <p className="font-medium text-foreground">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.dept}</p>
                    </div>
                    <span className="text-xs font-mono text-amber-600 bg-amber-50 px-2 py-1 rounded">Review Needed</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
