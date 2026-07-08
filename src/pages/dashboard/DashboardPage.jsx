import React, { useEffect, useState } from 'react';
import { Clock, CheckCircle2, XCircle, FileText, Plus, Loader2, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPath';

export default function DashboardPage() {
  const { token, user } = useSelector((state) => state.auth);
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMyRequests = async () => {
      try {
        const res = await axiosInstance.get(API_PATHS.REQUESTS.GET_MY_REQUESTS);
        setRequests(res.data.data.requests);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load your requests");
      } finally {
        setIsLoading(false);
      }
    };
    fetchMyRequests();
  }, [token]);

  const stats = {
    pending: requests.filter(r => r.status === 'PENDING' || r.status === 'IN_REVIEW').length,
    approved: requests.filter(r => r.status === 'APPROVED').length,
    rejected: requests.filter(r => r.status === 'REJECTED').length,
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case 'APPROVED': return { variant: 'default', bg: 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-emerald-200', icon: CheckCircle2, label: 'Approved' };
      case 'REJECTED': return { variant: 'destructive', bg: 'bg-red-100 text-red-700 hover:bg-red-200 border-red-200', icon: XCircle, label: 'Rejected' };
      case 'PENDING': 
      case 'IN_REVIEW': return { variant: 'secondary', bg: 'bg-amber-100 text-amber-700 hover:bg-amber-200 border-amber-200', icon: Clock, label: status === 'IN_REVIEW' ? 'In Review' : 'Pending' };
      default: return { variant: 'outline', bg: '', icon: FileText, label: status };
    }
  };

  if (isLoading) return <div className="flex justify-center p-10"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className='w-full space-y-6'>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Welcome back, {user?.first_name}</h1>
          <p className="text-sm text-muted-foreground mt-1">Track your submitted requests and their statuses.</p>
        </div>
        <Link to="/requests/new" className="inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-md text-sm font-medium hover:bg-primary/90 transition-colors shadow-sm">
          <Plus className="w-4 h-4" /> New Request
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-amber-50/50 border-amber-100 shadow-none dark:bg-amber-900/10 dark:border-amber-900/50">
          <CardContent className="p-6 flex justify-between items-start">
            <div><p className="text-xs font-semibold text-amber-800 dark:text-amber-500 uppercase tracking-wider">Pending</p><h3 className="text-3xl font-bold text-amber-600 dark:text-amber-400 mt-2">{stats.pending}</h3></div>
            <div className="p-3 bg-amber-100 dark:bg-amber-900/50 rounded-xl"><Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" /></div>
          </CardContent>
        </Card>
        <Card className="bg-emerald-50/50 border-emerald-100 shadow-none dark:bg-emerald-900/10 dark:border-emerald-900/50">
          <CardContent className="p-6 flex justify-between items-start">
            <div><p className="text-xs font-semibold text-emerald-800 dark:text-emerald-500 uppercase tracking-wider">Approved</p><h3 className="text-3xl font-bold text-emerald-600 dark:text-emerald-400 mt-2">{stats.approved}</h3></div>
            <div className="p-3 bg-emerald-100 dark:bg-emerald-900/50 rounded-xl"><CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" /></div>
          </CardContent>
        </Card>
        <Card className="bg-rose-50/50 border-rose-100 shadow-none dark:bg-rose-900/10 dark:border-rose-900/50">
          <CardContent className="p-6 flex justify-between items-start">
            <div><p className="text-xs font-semibold text-rose-800 dark:text-rose-500 uppercase tracking-wider">Rejected</p><h3 className="text-3xl font-bold text-rose-600 dark:text-rose-400 mt-2">{stats.rejected}</h3></div>
            <div className="p-3 bg-rose-100 dark:bg-rose-900/50 rounded-xl"><XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" /></div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3 border-b border-border">
          <CardTitle className="text-lg">Request History</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {requests.map((req) => {
              const Status = getStatusConfig(req.status);
              const StatusIcon = Status.icon;
              
              // Filter out pending approvals to only show actionable comments
              const pastApprovals = req.approvals?.filter(a => a.action !== 'PENDING' && a.comments) || [];

              return (
                <div key={req.id} className="p-5 hover:bg-muted/50 transition-colors flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-foreground">{req.request_type.name}</span>
                      <span className="text-[10px] font-mono text-muted-foreground border border-border px-1.5 py-0.5 rounded bg-secondary">{req.request_number || req.id.split('-')[0]}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{req.title}</p>
                    
                    {/* NEW: Manager Comments Section */}
                    {pastApprovals.length > 0 && (
                      <div className="mt-4 space-y-2">
                        {pastApprovals.map(approval => (
                          <div key={approval.id} className="flex gap-2.5 p-3 rounded-lg bg-secondary/50 border border-border/50 text-sm">
                            <MessageSquare className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                            <div>
                              <p className="font-semibold text-foreground text-xs mb-0.5">
                                {approval.approver.user.first_name} {approval.approver.user.last_name} 
                                <span className="text-muted-foreground font-normal ml-1">({approval.action})</span>
                              </p>
                              <p className="text-muted-foreground italic leading-relaxed">"{approval.comments}"</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                  </div>
                  <div className="flex flex-col items-start md:items-end gap-2 mt-2 md:mt-0">
                    <Badge variant={Status.variant} className={`font-mono text-[10px] flex items-center gap-1.5 px-2 py-1 ${Status.bg}`}>
                      <StatusIcon className="w-3 h-3" /> {Status.label}
                    </Badge>
                    <p className="text-xs font-medium text-muted-foreground">{new Date(req.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
              );
            })}
            {requests.length === 0 && (
              <div className="p-8 text-center text-muted-foreground">You haven't submitted any requests yet.</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}