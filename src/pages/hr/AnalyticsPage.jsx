import React, { useEffect, useState } from "react";
import { TrendingUp, Users, FileText, Calendar, Loader2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPath';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];

export default function AnalyticsPage() {
  const { token } = useSelector((state) => state.auth);
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await axiosInstance.get(API_PATHS.HR.ANALYTICS);
        setData(res.data.data);
      } catch (error) { toast.error(error.response?.data?.message || "Failed to load Analytics"); } 
      finally { setIsLoading(false); }
    };
    fetchAnalytics();
  }, [token]);

  if (isLoading) return <div className="flex justify-center p-10"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  const topCards = [
    { label: "Approval Rate", value: `${data?.topCards?.approvalRate || 0}%`, icon: TrendingUp, color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "On Leave Today", value: data?.topCards?.employeesOnLeaveToday || 0, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Pending Requests", value: data?.topCards?.pendingRequests || 0, icon: FileText, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Avg Monthly Leave", value: data?.topCards?.avgMonthlyLeave || 0, icon: Calendar, color: "text-purple-600", bg: "bg-purple-50" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Workforce Analytics</h1>
        <p className="text-sm text-muted-foreground mt-1">Long-term trends and leave utilization insights.</p>
      </div>

      {/* TOP CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {topCards.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label}>
            <CardContent className="p-5 flex items-center gap-4">
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center shrink-0 ${bg} ${color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase">{label}</p>
                <h3 className="text-2xl font-bold text-foreground mt-0.5">{value}</h3>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* LARGE CHART */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Monthly Leave Trend</CardTitle>
          <p className="text-xs text-muted-foreground">Total leave days taken across the organization</p>
        </CardHeader>
        <CardContent>
          {(data?.monthlyTrend?.length > 0) ? (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={data.monthlyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorLeave" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="leave" name="Leave Days" stroke="#3b82f6" fillOpacity={1} fill="url(#colorLeave)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
             <div className="h-[280px] flex items-center justify-center text-sm text-muted-foreground">No trend data available.</div>
          )}
        </CardContent>
      </Card>

      {/* SPLIT CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Leave by Department</CardTitle>
          </CardHeader>
          <CardContent>
            {(data?.leaveByDept?.length > 0) ? (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={data.leaveByDept} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border)" />
                  <XAxis type="number" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis dataKey="dept" type="category" tick={{ fontSize: 10, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                  <Bar dataKey="leave" name="Total Leaves" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[240px] flex items-center justify-center text-sm text-muted-foreground">No department data.</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Leave Type Distribution</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center">
            {(data?.leaveTypeDist?.length > 0) ? (
              <>
                <div className="w-1/2">
                  <ResponsiveContainer width="100%" height={240}>
                    <PieChart>
                      <Pie data={data.leaveTypeDist} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" stroke="none">
                        {data.leaveTypeDist.map((entry, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="w-1/2 space-y-3 pl-4 border-l border-border">
                  {data.leaveTypeDist.map((entry, i) => (
                    <div key={entry.name} className="flex flex-col">
                      <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground mb-1">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                        {entry.name}
                      </div>
                      <span className="font-bold text-lg text-foreground leading-none">{entry.value}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="w-full h-[240px] flex items-center justify-center text-sm text-muted-foreground">No leave types recorded.</div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Leave Balance Utilization</CardTitle>
            <p className="text-xs text-muted-foreground">Percentage of entitled annual leave used by employees</p>
          </CardHeader>
          <CardContent>
            {(data?.leaveBalanceUtilization?.length > 0) ? (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={data.leaveBalanceUtilization} margin={{ top: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="range" tick={{ fontSize: 10, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: 'var(--secondary)' }} contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                  <Bar dataKey="count" name="Employees" fill="#10b981" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[240px] flex items-center justify-center text-sm text-muted-foreground">Balance tracking not initialized.</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}