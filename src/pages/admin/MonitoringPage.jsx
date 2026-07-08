import React, { useState, useEffect } from 'react';
import {
  Search, RefreshCw, AlertTriangle, Clock, CheckCircle,
  Activity, Loader2, ChevronRight, User, Building2, Calendar,
  FileText, MoreVertical
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle
} from '@/components/ui/dialog';
import { useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPath';

// ─── helpers ──────────────────────────────────────────────────────────────────

const isToday = (dateStr) => {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  const now = new Date();
  return d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
};

// A request is SLA-breached if any of its approvals has is_overdue=true
// OR if a PENDING approval's due_at is in the past
const isSLABreached = (request) => {
  return request.approvals?.some(
    (a) => a.is_overdue === true ||
      (a.action === 'PENDING' && a.due_at && new Date(a.due_at) < new Date())
  );
};

const statusBadgeClass = (status) => {
  switch (status) {
    case 'APPROVED':  return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    case 'REJECTED':  return 'bg-red-100 text-red-700 border-red-200';
    case 'IN_REVIEW': return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'PENDING':   return 'bg-amber-100 text-amber-700 border-amber-200';
    default:          return 'bg-slate-100 text-slate-600 border-slate-200';
  }
};

const approvalActionClass = (action) => {
  switch (action) {
    case 'APPROVED': return 'text-emerald-600 bg-emerald-50';
    case 'REJECTED': return 'text-red-600 bg-red-50';
    case 'PENDING':  return 'text-amber-600 bg-amber-50';
    default:         return 'text-slate-600 bg-slate-50';
  }
};

// ─── Detail Modal ─────────────────────────────────────────────────────────────

function RequestDetailModal({ request, open, onClose }) {
  if (!request) return null;

  const employeeName = `${request.employee?.user?.first_name ?? ''} ${request.employee?.user?.last_name ?? ''}`.trim();
  const pendingApproval = request.approvals?.find((a) => a.action === 'PENDING');
  const pendingWith = pendingApproval
    ? `${pendingApproval.approver?.user?.first_name} ${pendingApproval.approver?.user?.last_name}`
    : null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-muted-foreground" />
            {request.request_number}
          </DialogTitle>
        </DialogHeader>

        {/* Core details grid */}
        <div className="grid grid-cols-2 gap-4 text-sm py-2">
          <div>
            <p className="text-[10px] font-mono text-muted-foreground tracking-wider mb-1">EMPLOYEE</p>
            <div className="flex items-center gap-2 font-medium">
              <User className="w-3.5 h-3.5 text-muted-foreground" />
              {employeeName || '—'}
            </div>
          </div>
          <div>
            <p className="text-[10px] font-mono text-muted-foreground tracking-wider mb-1">DEPARTMENT</p>
            <div className="flex items-center gap-2 font-medium">
              <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
              {request.department?.name || 'Unassigned'}
            </div>
          </div>
          <div>
            <p className="text-[10px] font-mono text-muted-foreground tracking-wider mb-1">REQUEST TYPE</p>
            <p className="font-medium">{request.request_type?.name || '—'}</p>
          </div>
          <div>
            <p className="text-[10px] font-mono text-muted-foreground tracking-wider mb-1">SUBMITTED</p>
            <div className="flex items-center gap-2 font-medium">
              <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
              {request.submitted_at ? new Date(request.submitted_at).toLocaleDateString() : '—'}
            </div>
          </div>
          <div>
            <p className="text-[10px] font-mono text-muted-foreground tracking-wider mb-1">STATUS</p>
            <Badge className={`font-mono text-[10px] ${statusBadgeClass(request.status)}`}>
              {request.status}
            </Badge>
          </div>
          <div>
            <p className="text-[10px] font-mono text-muted-foreground tracking-wider mb-1">CURRENT STAGE</p>
            <p className="font-medium font-mono">Level {request.current_stage ?? '—'}</p>
          </div>
        </div>

        {/* Title + Description */}
        <div className="border-t pt-4 space-y-3">
          <div>
            <p className="text-[10px] font-mono text-muted-foreground tracking-wider mb-1">TITLE</p>
            <p className="text-sm font-medium">{request.title}</p>
          </div>
          {request.description && (
            <div>
              <p className="text-[10px] font-mono text-muted-foreground tracking-wider mb-1">DESCRIPTION</p>
              <p className="text-sm bg-secondary p-3 rounded-md text-muted-foreground">
                {request.description}
              </p>
            </div>
          )}
        </div>

        {/* Approval chain */}
        <div className="border-t pt-4">
          <p className="text-[10px] font-mono text-muted-foreground tracking-wider mb-3">APPROVAL CHAIN</p>
          {request.approvals?.length === 0 ? (
            <p className="text-sm text-muted-foreground">No approval steps recorded yet.</p>
          ) : (
            <div className="space-y-2">
              {request.approvals.map((approval, idx) => {
                const approverName = `${approval.approver?.user?.first_name ?? ''} ${approval.approver?.user?.last_name ?? ''}`.trim();
                return (
                  <div
                    key={approval.id}
                    className="flex items-center gap-3 p-3 rounded-lg border border-border bg-secondary/50"
                  >
                    {/* Level indicator */}
                    <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-bold font-mono shrink-0">
                      {approval.approval_level}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">{approverName || 'Unknown'}</p>
                      {approval.comments && (
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">
                          "{approval.comments}"
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-semibold ${approvalActionClass(approval.action)}`}>
                        {approval.action}
                      </span>
                      {approval.acted_at && (
                        <span className="text-[10px] text-muted-foreground font-mono">
                          {new Date(approval.acted_at).toLocaleDateString()}
                        </span>
                      )}
                      {approval.action === 'PENDING' && approval.due_at && (
                        <span className={`text-[10px] font-mono ${new Date(approval.due_at) < new Date() ? 'text-red-500' : 'text-muted-foreground'}`}>
                          Due {new Date(approval.due_at).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pending with callout */}
          {pendingWith && (
            <div className="mt-3 flex items-center gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200">
              <Clock className="w-4 h-4 text-amber-600 shrink-0" />
              <p className="text-sm text-amber-800">
                Currently waiting on <span className="font-semibold">{pendingWith}</span>
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function MonitoringPage() {
  const { token } = useSelector((state) => state.auth);
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');

  const fetchRequests = async () => {
    setIsLoading(true);
    try {
      const res = await axiosInstance.get(API_PATHS.REQUESTS.GET_ALL_ORG);
      setRequests(res.data.data.requests);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load monitoring data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchRequests(); }, [token]);

  // ── Stat card computations (no extra API call — all from requests array) ──
  const stats = {
    total: requests.length,
    active: requests.filter((r) => r.status === 'PENDING' || r.status === 'IN_REVIEW').length,
    slaBreaches: requests.filter(isSLABreached).length,
    resolvedToday: requests.filter(
      (r) => (r.status === 'APPROVED' || r.status === 'REJECTED') && isToday(r.completed_at)
    ).length,
  };

  // ── Table filtering ────────────────────────────────────────────────────────
  const filtered = requests.filter((r) => {
    const matchStatus = statusFilter === 'All' || r.status === statusFilter;
    const employeeName = `${r.employee?.user?.first_name ?? ''} ${r.employee?.user?.last_name ?? ''}`;
    const matchSearch =
      (r.request_number ?? '').toLowerCase().includes(search.toLowerCase()) ||
      employeeName.toLowerCase().includes(search.toLowerCase()) ||
      (r.request_type?.name ?? '').toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  if (isLoading)
    return (
      <div className="flex justify-center p-10">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Monitoring</h1>
          <p className="text-muted-foreground">
            Real-time overview of all request pipelines
          </p>
        </div>
        <Button variant="outline" className="gap-2" onClick={fetchRequests} disabled={isLoading}>
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* ── Stat Cards ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-mono text-muted-foreground tracking-widest">TOTAL REQUESTS</p>
              <p className="text-2xl font-bold text-foreground font-mono">{stats.total}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-mono text-muted-foreground tracking-widest">NEEDS ACTION</p>
              <p className="text-2xl font-bold text-amber-600 font-mono">{stats.active}</p>
            </div>
          </CardContent>
        </Card>

        <Card className={stats.slaBreaches > 0 ? 'border-red-200' : ''}>
          <CardContent className="p-5 flex items-center gap-4">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${stats.slaBreaches > 0 ? 'bg-red-50 text-red-600' : 'bg-slate-50 text-slate-400'}`}>
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-mono text-muted-foreground tracking-widest">SLA BREACHES</p>
              <p className={`text-2xl font-bold font-mono ${stats.slaBreaches > 0 ? 'text-red-600' : 'text-foreground'}`}>
                {stats.slaBreaches}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-mono text-muted-foreground tracking-widest">RESOLVED TODAY</p>
              <p className="text-2xl font-bold text-emerald-600 font-mono">{stats.resolvedToday}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ── Request Queue Table ─────────────────────────────────────────────── */}
      <Card>
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-base font-semibold">Request Queue Pipeline</CardTitle>
              <p className="text-xs text-muted-foreground font-mono mt-0.5">
                {filtered.length} of {requests.length} requests
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative w-64">
                <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-muted-foreground" />
                <Input
                  className="pl-9"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search ID, employee, type..."
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Statuses</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="IN_REVIEW">In Review</SelectItem>
                  <SelectItem value="APPROVED">Approved</SelectItem>
                  <SelectItem value="REJECTED">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                {[
                  'Request ID', 'Type', 'Employee', 'Department',
                  'Status', 'Stage', 'Pending With', 'Submitted', 'Details'
                ].map((h) => (
                  <TableHead key={h} className="text-[10px] font-mono tracking-wider">
                    {h.toUpperCase()}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>

            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-12 text-muted-foreground">
                    <Activity className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    No requests match your filters
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((r) => {
                  // "Pending With" — first approval that's still PENDING
                  const pendingApproval = r.approvals?.find((a) => a.action === 'PENDING');
                  const pendingWith = pendingApproval
                    ? `${pendingApproval.approver?.user?.first_name ?? ''} ${pendingApproval.approver?.user?.last_name ?? ''}`.trim()
                    : null;

                  const breached = isSLABreached(r);

                  return (
                    <TableRow
                      key={r.id}
                      className={`hover:bg-muted/50 transition-colors ${breached ? 'bg-red-50/30' : ''}`}
                    >
                      <TableCell className="font-mono text-xs text-primary font-medium">
                        <div className="flex items-center gap-1.5">
                          {breached && (
                            <AlertTriangle className="w-3 h-3 text-red-500 shrink-0" title="SLA Breached" />
                          )}
                          {r.request_number}
                        </div>
                      </TableCell>

                      <TableCell className="text-sm text-foreground">
                        {r.request_type?.name ?? '—'}
                      </TableCell>

                      <TableCell className="text-sm text-foreground">
                        {r.employee?.user?.first_name ?? ''} {r.employee?.user?.last_name ?? ''}
                      </TableCell>

                      <TableCell className="text-sm text-muted-foreground">
                        {r.department?.name ?? 'Unassigned'}
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`font-mono text-[10px] ${statusBadgeClass(r.status)}`}
                        >
                          {r.status.replace('_', ' ')}
                        </Badge>
                      </TableCell>

                      <TableCell className="text-xs font-mono text-muted-foreground">
                        {r.current_stage != null ? `Level ${r.current_stage}` : '—'}
                      </TableCell>

                      {/* KEY COLUMN: who's holding it up */}
                      <TableCell className="text-xs font-mono">
                        {pendingWith ? (
                          <span className="text-amber-700 font-medium">{pendingWith}</span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>

                      <TableCell className="text-xs text-muted-foreground font-mono">
                        {r.submitted_at
                          ? new Date(r.submitted_at).toLocaleDateString()
                          : '—'}
                      </TableCell>

                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2 text-xs gap-1"
                          onClick={() => setSelectedRequest(r)}
                        >
                          View <ChevronRight className="w-3 h-3" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* ── Detail Modal ────────────────────────────────────────────────────── */}
      <RequestDetailModal
        request={selectedRequest}
        open={!!selectedRequest}
        onClose={() => setSelectedRequest(null)}
      />
    </div>
  );
}