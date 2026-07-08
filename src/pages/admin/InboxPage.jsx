import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Search, Clock, CheckCircle, XCircle, Building2, Calendar, Loader2, Globe } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPath';

// FIX: Match these exactly against what your auth middleware puts in the Redux
// store. Your middleware sets user.role to the SystemRole CODE, not the display
// name — so check for 'ORG_ADMIN' and 'HR_MANAGER', not 'Organization Admin'.
const HIGH_LEVEL_ROLES = ['ORG_ADMIN', 'HR_MANAGER', 'SUPER_ADMIN', 'DEPT_ADMIN'];

export default function InboxPage() {
  const { token, user } = useSelector((state) => state.auth);

  const [pendingTasks, setPendingTasks] = useState([]);
  const [historyTasks, setHistoryTasks] = useState([]);
  const [allOrgRequests, setAllOrgRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  const [selectedTask, setSelectedTask] = useState(null);
  const [activeTab, setActiveTab] = useState('pending');
  const [search, setSearch] = useState('');
  const [rejectReason, setRejectReason] = useState('');

  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);

  // FIX: user.role holds the role CODE string from the JWT (e.g. 'HR_MANAGER'),
  // not the display name (e.g. 'HR Manager'). Adjust if your auth slice stores
  // something different (check what protect middleware puts on req.user.role).
  const isHighLevelAdmin = HIGH_LEVEL_ROLES.includes(user?.role);

  const fetchInbox = async () => {
    setIsLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };

      const [inboxRes, historyRes] = await Promise.all([
        axiosInstance.get(API_PATHS.REQUESTS.GET_INBOX),
        axiosInstance.get(API_PATHS.REQUESTS.GET_INBOX_HISTORY)
      ]);

      setPendingTasks(inboxRes.data.data.inbox);
      setHistoryTasks(historyRes.data.data.history);

      // Only hit the /all endpoint if the user actually has rights to it
      if (isHighLevelAdmin) {
        const allRes = await axiosInstance.get(API_PATHS.REQUESTS.GET_ALL_ORG);
        setAllOrgRequests(allRes.data.data.requests);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load approval queue');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchInbox(); }, [token]);

  const handleProcessAction = async (action) => {
    if (action === 'REJECTED' && !rejectReason.trim()) {
      return toast.error('Rejection reason is required.');
    }
    setIsProcessing(true);
    try {
      await axiosInstance.patch(API_PATHS.REQUESTS.UPDATE_STATUS(selectedTask.request.id), {
        action,
        comments: action === 'REJECTED' ? rejectReason : 'Approved via dashboard.'
      });

      toast.success(`Request ${action.toLowerCase()} successfully!`);
      setShowApproveDialog(false);
      setShowRejectDialog(false);
      setSelectedTask(null);
      setRejectReason('');
      fetchInbox();
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  // Shape personal inbox tasks into a common display format
  const mapMyTasks = (tasks) =>
    tasks.map((task) => ({
      approvalId: task.id,
      request: task.request,
      employeeName: `${task.request.employee.user.first_name} ${task.request.employee.user.last_name}`,
      department: task.request.department?.name || 'Unassigned',
      type: task.request.request_type.name,
      submittedDate: task.request.submitted_at
        ? new Date(task.request.submitted_at).toLocaleDateString()
        : '—',
      actedDate: task.acted_at ? new Date(task.acted_at).toLocaleDateString() : '—',
      status: task.action
    }));

  // Shape org-wide requests into the same display format
  const mapAllRequests = (reqs) =>
    reqs.map((req) => ({
      approvalId: req.id,
      request: req,
      employeeName: `${req.employee.user.first_name} ${req.employee.user.last_name}`,
      department: req.department?.name || 'Unassigned',
      type: req.request_type.name,
      submittedDate: req.submitted_at
        ? new Date(req.submitted_at).toLocaleDateString()
        : '—',
      actedDate: null,
      status: req.status,
      pendingWith:
        req.approvals?.length > 0
          ? `${req.approvals[0].approver.user.first_name} ${req.approvals[0].approver.user.last_name}`
          : null
    }));

  const allApproved = historyTasks.filter((t) => t.action === 'APPROVED');
  const allRejected = historyTasks.filter((t) => t.action === 'REJECTED');

  let currentDataset = [];
  if (activeTab === 'pending') currentDataset = mapMyTasks(pendingTasks);
  else if (activeTab === 'approved') currentDataset = mapMyTasks(allApproved);
  else if (activeTab === 'rejected') currentDataset = mapMyTasks(allRejected);
  else if (activeTab === 'all') currentDataset = mapAllRequests(allOrgRequests);

  const filteredTasks = currentDataset.filter(
    (task) =>
      task.employeeName.toLowerCase().includes(search.toLowerCase()) ||
      task.type.toLowerCase().includes(search.toLowerCase()) ||
      task.status.toLowerCase().includes(search.toLowerCase())
  );

  const statusBadgeClass = (status) => {
    if (status === 'APPROVED') return 'bg-emerald-100 text-emerald-700';
    if (status === 'REJECTED') return 'bg-red-100 text-red-700';
    return 'bg-amber-100 text-amber-700';
  };

  if (isLoading)
    return (
      <div className="flex justify-center p-10">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Approval Queue</h1>
        <p className="text-muted-foreground">Review and action employee requests</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <p className="text-xs font-mono text-muted-foreground tracking-widest mb-2">PENDING ACTIONS</p>
            <div className="text-2xl font-bold text-amber-600">{pendingTasks.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-xs font-mono text-muted-foreground tracking-widest mb-2">YOU APPROVED</p>
            <div className="text-2xl font-bold text-emerald-600">{allApproved.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-xs font-mono text-muted-foreground tracking-widest mb-2">YOU REJECTED</p>
            <div className="text-2xl font-bold text-red-600">{allRejected.length}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap gap-4 items-center justify-between">
            {/* Tabs */}
            <div className="flex flex-wrap gap-2">
              <Button
                variant={activeTab === 'pending' ? 'default' : 'outline'}
                onClick={() => setActiveTab('pending')}
                className="gap-2"
              >
                <Clock className="w-4 h-4" /> My Inbox
                {pendingTasks.length > 0 && (
                  <span className="ml-1 bg-primary-foreground text-primary text-xs font-bold rounded-full px-1.5 py-0.5">
                    {pendingTasks.length}
                  </span>
                )}
              </Button>
              <Button
                variant={activeTab === 'approved' ? 'default' : 'outline'}
                onClick={() => setActiveTab('approved')}
                className="gap-2"
              >
                <CheckCircle className="w-4 h-4" /> Approved
              </Button>
              <Button
                variant={activeTab === 'rejected' ? 'default' : 'outline'}
                onClick={() => setActiveTab('rejected')}
                className="gap-2"
              >
                <XCircle className="w-4 h-4" /> Rejected
              </Button>
              {isHighLevelAdmin && (
                <Button
                  variant={activeTab === 'all' ? 'default' : 'outline'}
                  onClick={() => setActiveTab('all')}
                  className="gap-2 ml-2 border-dashed border-blue-300 text-blue-700 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-700"
                >
                  <Globe className="w-4 h-4" /> 
                  {user?.role === 'DEPT_ADMIN' ? 'Department Overview' : 'Company Overview'}
                </Button>
              )}
            </div>

            {/* Search */}
            <div className="relative w-64">
              <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-muted-foreground" />
              <Input
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search queue..."
              />
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="text-[10px] font-mono tracking-wider">EMPLOYEE</TableHead>
                <TableHead className="text-[10px] font-mono tracking-wider">DEPARTMENT</TableHead>
                <TableHead className="text-[10px] font-mono tracking-wider">REQUEST TYPE</TableHead>
                <TableHead className="text-[10px] font-mono tracking-wider">
                  {activeTab === 'approved' || activeTab === 'rejected' ? 'ACTIONED DATE' : 'SUBMITTED DATE'}
                </TableHead>
                <TableHead className="text-[10px] font-mono tracking-wider">STATUS</TableHead>
                <TableHead className="text-[10px] font-mono tracking-wider">
                  {activeTab === 'all' ? 'PENDING WITH' : 'ACTIONS'}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTasks.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No requests found
                  </TableCell>
                </TableRow>
              ) : (
                filteredTasks.map((task) => (
                  <TableRow key={task.approvalId} className="hover:bg-muted/50">
                    <TableCell className="font-medium">{task.employeeName}</TableCell>
                    <TableCell className="text-muted-foreground">{task.department}</TableCell>
                    <TableCell>{task.type}</TableCell>
                    <TableCell className="text-muted-foreground font-mono text-xs">
                      {activeTab === 'approved' || activeTab === 'rejected'
                        ? task.actedDate
                        : task.submittedDate}
                    </TableCell>
                    <TableCell>
                      <Badge className={`font-mono text-[10px] ${statusBadgeClass(task.status)}`}>
                        {task.status.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {activeTab === 'all' ? (
                        <span className="text-xs text-muted-foreground font-mono">
                          {task.pendingWith ?? '—'}
                        </span>
                      ) : activeTab === 'pending' ? (
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedTask(task)}
                            >
                              Review
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="sm:max-w-[600px]">
                            <DialogHeader>
                              <DialogTitle>Review Request</DialogTitle>
                            </DialogHeader>
                            <div className="grid grid-cols-2 gap-4 text-sm py-4">
                              <div>
                                <Label className="text-xs font-mono text-muted-foreground">EMPLOYEE</Label>
                                <div className="font-medium mt-1">{task.employeeName}</div>
                              </div>
                              <div>
                                <Label className="text-xs font-mono text-muted-foreground">DEPARTMENT</Label>
                                <div className="font-medium mt-1 flex items-center gap-2">
                                  <Building2 className="w-3.5 h-3.5" />{task.department}
                                </div>
                              </div>
                              <div>
                                <Label className="text-xs font-mono text-muted-foreground">REQUEST TYPE</Label>
                                <div className="font-medium mt-1">{task.type}</div>
                              </div>
                              <div>
                                <Label className="text-xs font-mono text-muted-foreground">SUBMITTED</Label>
                                <div className="font-medium mt-1 flex items-center gap-2">
                                  <Calendar className="w-3.5 h-3.5" />{task.submittedDate}
                                </div>
                              </div>
                            </div>
                            <div className="border-t pt-4">
                              <Label className="text-xs font-mono text-muted-foreground">TITLE</Label>
                              <p className="text-sm mt-1 font-medium">{task.request.title}</p>
                            </div>
                            {task.request.description && (
                              <div className="mt-3">
                                <Label className="text-xs font-mono text-muted-foreground">DESCRIPTION</Label>
                                <p className="text-sm mt-2 bg-secondary p-3 rounded-md">
                                  {task.request.description}
                                </p>
                              </div>
                            )}

                            {/* --- ADD THIS NEW SECTION BELOW DESCRIPTION --- */}
                            {task.request.approvals && task.request.approvals.filter(a => a.action !== 'PENDING').length > 0 && (
                              <div className="mt-4 pt-4 border-t border-border">
                                <Label className="text-xs font-mono text-muted-foreground mb-2 block">FORWARDING COMMENTS & HISTORY</Label>
                                <div className="space-y-2">
                                  {task.request.approvals
                                    .filter(a => a.action !== 'PENDING')
                                    .map((approval) => (
                                      <div key={approval.id} className="bg-blue-50/50 dark:bg-blue-900/10 p-3 rounded-md border border-blue-100 dark:border-blue-800/50">
                                        <div className="flex justify-between items-start mb-1 text-sm">
                                          <span className="font-semibold text-blue-900 dark:text-blue-300">
                                            {approval.approver.user.first_name} {approval.approver.user.last_name}
                                          </span>
                                          <Badge variant="outline" className="text-[10px] font-mono border-blue-200 text-blue-700 dark:border-blue-700 dark:text-blue-400 bg-transparent">
                                            {approval.action}
                                          </Badge>
                                        </div>
                                        <p className="text-sm text-blue-800/80 dark:text-blue-300/80 italic">
                                          "{approval.comments || 'No comments provided.'}"
                                        </p>
                                      </div>
                                    ))}
                                </div>
                              </div>
                            )}
                            {/* ------------------------------------------- */}

                            <div className="flex justify-end gap-3 mt-6">
                              <Button
                                variant="destructive"
                                onClick={() => setShowRejectDialog(true)}
                              >
                                Reject
                              </Button>
                              <Button
                                className="bg-emerald-600 hover:bg-emerald-700"
                                onClick={() => setShowApproveDialog(true)}
                              >
                                Approve
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          {task.status === 'APPROVED' ? '✓ Approved' : '✗ Rejected'}
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Approve confirmation */}
      <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader><DialogTitle>Approve Request</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to approve this request from{' '}
            <span className="font-medium text-foreground">{selectedTask?.employeeName}</span>?
          </p>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setShowApproveDialog(false)}>Cancel</Button>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={() => handleProcessAction('APPROVED')}
              disabled={isProcessing}
            >
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Confirm Approval'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Reject confirmation */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader><DialogTitle>Reject Request</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
              Please provide a reason for rejecting this request.
            </p>
            <Textarea
              placeholder="Rejection reason (required)..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowRejectDialog(false)}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={() => handleProcessAction('REJECTED')}
              disabled={!rejectReason.trim() || isProcessing}
            >
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Confirm Rejection'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}