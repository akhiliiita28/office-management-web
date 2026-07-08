import React, { useEffect, useState } from "react";
import { Users, FileText, Clock, Building2, Activity, CheckCircle, AlertTriangle, Loader2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPath';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg p-3 shadow-md border bg-card text-xs font-mono">
      <div className="font-medium mb-1 text-foreground">{label}</div>
      {payload.map((p) => (
        <div key={p.name} style={{ color: p.color || p.fill }}>{p.name}: {p.value}</div>
      ))}
    </div>
  );
};

export function AdminDashboardPage() {
  const { token } = useSelector((state) => state.auth);
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await axiosInstance.get(API_PATHS.ORG_ADMIN.GET_DASHBOARD);
        setData(res.data.data);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load dashboard data");
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboard();
  }, [token]);

  if (isLoading) return <div className="flex justify-center p-10"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  const statCards = [
    { label: "Total Users", value: data?.stats.totalUsers || 0, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Active Requests", value: data?.stats.activeRequests || 0, icon: FileText, color: "text-sky-600", bg: "bg-sky-50" },
    { label: "Pending Approvals", value: data?.stats.pendingApprovals || 0, icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Department Count", value: data?.stats.deptCount || 0, icon: Building2, color: "text-emerald-600", bg: "bg-emerald-50" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back! Here's what's happening in your organization.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-muted-foreground font-mono tracking-widest">{label.toUpperCase()}</span>
                <div className={`w-8 h-8 rounded flex items-center justify-center ${bg} ${color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-semibold text-foreground">{value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Request Volume by Department</CardTitle>
          </CardHeader>
          <CardContent>
            {data?.deptVolume?.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={data.deptVolume} barSize={28}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="dept" tick={{ fontSize: 10, fontFamily: "var(--font-mono)", fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fontFamily: "var(--font-mono)", fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="requests" name="Requests" fill="#2563EB" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[240px] flex items-center justify-center text-sm text-muted-foreground">No departmental requests yet.</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Approval Status</CardTitle>
          </CardHeader>
          <CardContent>
            {(data?.statusDist?.length > 0) ? (
              <>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={data.statusDist} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" stroke="none">
                      {data.statusDist.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-4 space-y-2 max-h-[80px] overflow-y-auto">
                  {data.statusDist.map(({ name, value, color }) => (
                    <div key={name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ background: color }} />
                        <span className="text-xs text-muted-foreground font-mono">{name}</span>
                      </div>
                      <span className="text-xs font-medium text-foreground font-mono">{value}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-[240px] flex items-center justify-center text-sm text-muted-foreground">No requests to display.</div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Recent Activity</CardTitle>
          <p className="text-xs mt-1 text-muted-foreground font-mono">Latest system events</p>
        </CardHeader>
        <CardContent className="space-y-3 pt-2">
          {data?.recentActivity?.length === 0 && (
            <p className="text-xs text-muted-foreground py-4 text-center">No activity recorded yet.</p>
          )}
          {data?.recentActivity?.map((activity) => (
            <div key={activity.id} className="flex items-start gap-3 pb-3 border-b last:border-0 last:pb-0">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                activity.type === "approved" ? "bg-emerald-50 text-emerald-600" :
                activity.type === "rejected" ? "bg-red-50 text-red-600" :
                "bg-blue-50 text-blue-600"
              }`}>
                {activity.type === "approved" ? <CheckCircle className="w-4 h-4" /> :
                 activity.type === "rejected" ? <AlertTriangle className="w-4 h-4" /> :
                 <Activity className="w-4 h-4" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm text-foreground">{activity.action}</div>
                <div className="text-xs text-muted-foreground">{activity.user}</div>
              </div>
              <div className="text-xs text-muted-foreground font-mono whitespace-nowrap">
                {new Date(activity.time).toLocaleString([], {month:'short', day:'numeric', hour:'2-digit', minute:'2-digit'})}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}