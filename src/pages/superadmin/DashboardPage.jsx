import React, { useEffect, useState } from 'react';
import { Building2, Users, Loader2, ArrowRight, ClipboardList, Activity, Clock, ShieldAlert } from 'lucide-react';
import { useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPath';

export default function DashboardPage() {
  const { token } = useSelector((state) => state.auth);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axiosInstance.get(API_PATHS.SUPER_ADMIN.GET_STATS);
        setStats(res.data.data);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load platform stats");
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, [token]);

  if (isLoading) return <div className="flex justify-center p-10"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Platform Overview</h1>
        <p className="text-sm text-muted-foreground mt-2">Monitor tenant operations, onboarding, and administrative activity.</p>
      </div>

      {/* TOP CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground font-mono tracking-widest uppercase">Total Organizations</p>
              <div className="flex items-baseline gap-2 mt-1">
                <h3 className="text-2xl font-bold text-foreground">{stats?.topCards?.totalOrgs || 0}</h3>
                <span className="text-xs text-emerald-600 font-medium">+{stats?.topCards?.newOrgsThisMonth || 0} this month</span>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground font-mono tracking-widest uppercase">Platform Users</p>
              <h3 className="text-2xl font-bold text-foreground mt-1">{stats?.topCards?.totalUsers?.toLocaleString() || 0}</h3>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center">
              <ClipboardList className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground font-mono tracking-widest uppercase">Open Requests</p>
              <h3 className="text-2xl font-bold text-foreground mt-1">{stats?.topCards?.openRequests?.toLocaleString() || 0}</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: Main Tables */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-lg">Recent Organizations</CardTitle>
                <p className="text-xs text-muted-foreground mt-1">Latest tenants onboarded to the platform</p>
              </div>
              <Button variant="ghost" onClick={() => navigate("/superadmin/organizations")} className="text-blue-600 text-sm gap-1">
                View all <ArrowRight className="w-4 h-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="text-[10px] font-mono tracking-wider">ORGANIZATION</TableHead>
                    <TableHead className="text-[10px] font-mono tracking-wider">USERS</TableHead>
                    <TableHead className="text-[10px] font-mono tracking-wider">STATUS</TableHead>
                    <TableHead className="text-[10px] font-mono tracking-wider text-right">JOINED</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats?.recentOrgs?.map((org) => (
                    <TableRow key={org.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-md bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
                            {org.name.substring(0, 2).toUpperCase()}
                          </div>
                          <span className="font-medium text-foreground">{org.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm font-mono text-muted-foreground">{org._count?.users || 0}</TableCell>
                      <TableCell>
                        <Badge variant={org.is_active ? "default" : "destructive"} className="font-mono bg-opacity-20 text-emerald-600 bg-emerald-100">
                          {org.is_active ? "Active" : "Suspended"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-xs text-muted-foreground font-mono">
                        {new Date(org.created_at).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Top Organizations by Activity</CardTitle>
              <p className="text-xs text-muted-foreground mt-1">Ranked by total historical request volume</p>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="text-[10px] font-mono tracking-wider">ORGANIZATION</TableHead>
                    <TableHead className="text-[10px] font-mono tracking-wider">EMPLOYEES</TableHead>
                    <TableHead className="text-[10px] font-mono tracking-wider">TOTAL REQUESTS</TableHead>
                    <TableHead className="text-[10px] font-mono tracking-wider text-right">STATUS</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats?.topOrgs?.map((org) => (
                    <TableRow key={org.id}>
                      <TableCell className="font-medium text-foreground">{org.name}</TableCell>
                      <TableCell className="text-sm font-mono text-muted-foreground">{org._count?.users || 0}</TableCell>
                      <TableCell className="text-sm font-mono text-foreground font-medium">{org._count?.requests?.toLocaleString() || 0}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant="outline" className="font-mono text-emerald-600 border-emerald-200 bg-emerald-50">Active</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT COLUMN: Action Queues & Logs */}
        <div className="space-y-6">
          
          <Card className="border-amber-200 bg-amber-50/30 dark:border-amber-900/50 dark:bg-amber-900/10 shadow-sm">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-amber-600" />
                <CardTitle className="text-lg text-amber-900 dark:text-amber-500">Recent Admin Actions</CardTitle>
              </div>
              <p className="text-xs text-amber-700 dark:text-amber-400/80 mt-1">Latest platform-level changes</p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stats?.recentAdminLogs?.map((log) => (
                  <div key={log.id} className="bg-white dark:bg-card border border-amber-100 dark:border-amber-900/50 rounded-lg p-3">
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-sm font-semibold text-foreground">{log.action}</span>
                      <Badge variant="secondary" className="text-[10px] font-mono bg-amber-100 text-amber-700 hover:bg-amber-100">
                        {new Date(log.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">{log.entity_type}</span> • By {log.actor?.first_name} {log.actor?.last_name}
                    </div>
                  </div>
                ))}
                {(!stats?.recentAdminLogs || stats.recentAdminLogs.length === 0) && (
                   <p className="text-xs text-muted-foreground text-center py-4">No recent actions recorded.</p>
                )}
                {/* BUG FIXED: Properly navigates to the Audit Logs page */}
                <Button variant="outline" onClick={() => navigate('/superadmin/logs')} className="w-full text-xs text-amber-700 border-amber-200 bg-transparent hover:bg-amber-100">
                  View All Logs
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4 border-b border-border">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-600" />
                <CardTitle className="text-lg">Platform Activity</CardTitle>
              </div>
              <p className="text-xs text-muted-foreground mt-1">What happened across all tenants today</p>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Organizations Created</span>
                <span className="font-mono font-medium text-foreground">{stats?.platformActivity?.todayOrgsCreated || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Users Added</span>
                <span className="font-mono font-medium text-foreground">{stats?.platformActivity?.todayUsersAdded || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Requests Approved</span>
                <span className="font-mono font-medium text-foreground">{stats?.platformActivity?.todayRequestsApproved || 0}</span>
              </div>
              <div className="pt-4 border-t border-border">
                <p className="text-xs text-muted-foreground mb-1">Most Active Organization Today</p>
                <div className="font-medium text-sm text-primary">{stats?.platformActivity?.mostActiveOrg}</div>
              </div>
              <Button variant="secondary" onClick={() => navigate("/superadmin/logs")} className="w-full text-xs">
                View Global Audit Logs
              </Button>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}