import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle, XCircle, AlertCircle, Loader2, Forward } from 'lucide-react';
import { useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPath';

export default function TeamRequestsPage() {
  const { token } = useSelector((state) => state.auth);
  
  const [pendingTasks, setPendingTasks] = useState([]);
  const [historyTasks, setHistoryTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const [activeTab, setActiveTab] = useState('pending');
  const [selectedTask, setSelectedTask] = useState(null);
  
  // Action State
  const [actionReason, setActionReason] = useState("");
  const [forwardRole, setForwardRole] = useState("AUTO");
  
  // Modals
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [showForwardDialog, setShowForwardDialog] = useState(false);

  const fetchInbox = async () => {
    try {
      const [pendingRes, historyRes] = await Promise.all([
        axiosInstance.get(API_PATHS.REQUESTS.GET_INBOX),
        axiosInstance.get(API_PATHS.REQUESTS.GET_INBOX_HISTORY)
      ]);

      setPendingTasks(pendingRes.data.data.inbox);
      setHistoryTasks(historyRes.data.data.history);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load team requests");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchInbox(); }, [token]);

  const handleProcessAction = async (action) => {
    if (action === 'REJECTED' && !actionReason.trim()) {
      return toast.error("Rejection reason is required.");
    }

    setIsProcessing(true);
    try {
      const defaultComment = action === 'FORWARDED' ? "Forwarded for further review." : "Approved by Reporting Manager.";
      
      const payload = { 
        action: action, 
        comments: actionReason || defaultComment,
        forwardRoleCode: action === 'FORWARDED' ? forwardRole : null // Pass the selected role
      };

      await axiosInstance.patch(API_PATHS.REQUESTS.UPDATE_STATUS(selectedTask.request.id), payload);

      toast.success(`Request ${action.toLowerCase()} successfully!`);
      
      setShowApproveDialog(false); 
      setShowRejectDialog(false); 
      setShowForwardDialog(false);
      setSelectedTask(null); 
      setActionReason("");
      setForwardRole("AUTO");
      fetchInbox(); 
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const allApproved = historyTasks.filter(t => t.action === 'APPROVED');
  const allRejected = historyTasks.filter(t => t.action === 'REJECTED');
  const allForwarded = historyTasks.filter(t => t.action === 'FORWARDED');

  const currentDataset = 
    activeTab === 'pending' ? pendingTasks : 
    activeTab === 'approved' ? allApproved : 
    activeTab === 'forwarded' ? allForwarded : allRejected;

  if (isLoading) return <div className="flex justify-center p-10"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Team Requests</h1>
        <p className="text-sm text-muted-foreground mt-2">Review, approve, or forward requests from your direct reports.</p>
      </div>

      {pendingTasks.length > 0 && (
        <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-900/50 rounded-xl p-4 flex gap-3 shadow-sm">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-semibold text-amber-800 dark:text-amber-500">Pending Action Required</h4>
            <p className="text-sm text-amber-700 dark:text-amber-400 mt-1">You have {pendingTasks.length} team request(s) awaiting your review.</p>
          </div>
        </div>
      )}

      <div className="flex gap-2 border-b border-border pb-4 overflow-x-auto">
        <button onClick={() => setActiveTab('pending')} className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-2 ${activeTab === 'pending' ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-card text-muted-foreground border hover:bg-secondary'}`}>
          Pending {pendingTasks.length > 0 && <span className="bg-background/20 px-1.5 py-0.5 rounded-md text-[10px]">{pendingTasks.length}</span>}
        </button>
        <button onClick={() => setActiveTab('approved')} className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${activeTab === 'approved' ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-card text-muted-foreground border hover:bg-secondary'}`}>
          Approved
        </button>
        <button onClick={() => setActiveTab('forwarded')} className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${activeTab === 'forwarded' ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-card text-muted-foreground border hover:bg-secondary'}`}>
          Forwarded
        </button>
        <button onClick={() => setActiveTab('rejected')} className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${activeTab === 'rejected' ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-card text-muted-foreground border hover:bg-secondary'}`}>
          Rejected
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {currentDataset.length === 0 ? (
           <div className="text-center py-12 bg-card border rounded-2xl border-dashed">
             <CheckCircle className="w-12 h-12 text-muted-foreground mx-auto opacity-20 mb-3" />
             <p className="text-muted-foreground">No requests found in this queue.</p>
           </div>
        ) : (
          currentDataset.map((task) => (
            <div key={task.id} className="bg-card border border-border rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold shrink-0">
                    {task.request.employee.user.first_name[0]}{task.request.employee.user.last_name[0]}
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{task.request.employee.user.first_name} {task.request.employee.user.last_name}</h3>
                    
                    <p className="text-sm text-foreground mt-1">
                      <span className="font-bold text-primary mr-2">{task.request.request_type.name}</span> 
                      {task.request.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2 font-mono whitespace-pre-wrap">
                      {task.request.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-start gap-2 border-t md:border-t-0 border-border pt-3 md:pt-0">
                  <Badge variant={activeTab === 'pending' ? 'secondary' : activeTab === 'approved' ? 'default' : activeTab === 'forwarded' ? 'outline' : 'destructive'} className="font-mono text-xs">
                    {activeTab === 'forwarded' ? 'FORWARDED' : activeTab.toUpperCase()}
                  </Badge>
                  <span className="text-xs font-medium text-muted-foreground font-mono">
                    {new Date(activeTab === 'pending' ? task.request.submitted_at : task.acted_at).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {activeTab === 'pending' && (
                <div className="mt-5 pt-4 border-t border-border flex flex-wrap gap-3">
                  <Button className="bg-emerald-600 hover:bg-emerald-700 gap-1.5" onClick={() => { setSelectedTask(task); setShowApproveDialog(true); }}>
                    <CheckCircle className="w-4 h-4" /> Approve
                  </Button>
                  <Button variant="outline" className="gap-1.5 bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100 dark:bg-blue-900/30 dark:border-blue-800 dark:text-blue-400" onClick={() => { setSelectedTask(task); setShowForwardDialog(true); }}>
                    <Forward className="w-4 h-4" /> Forward...
                  </Button>
                  <Button variant="destructive" className="gap-1.5" onClick={() => { setSelectedTask(task); setShowRejectDialog(true); }}>
                    <XCircle className="w-4 h-4" /> Reject
                  </Button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* APPROVE DIALOG */}
      <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader><DialogTitle>Approve Request</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">This will fully approve the request for <span className="font-medium text-foreground">{selectedTask?.request.employee.user.first_name}</span>. It will not be sent to HR.</p>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setShowApproveDialog(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => handleProcessAction('APPROVED')} disabled={isProcessing}>
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm Approval"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* FORWARD DIALOG */}
      <Dialog open={showForwardDialog} onOpenChange={setShowForwardDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader><DialogTitle>Forward Request</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">Select a department or role to escalate this request to.</p>
            
            <div className="space-y-2">
              <Label className="text-xs font-mono tracking-wider">FORWARD TO</Label>
              <Select value={forwardRole} onValueChange={setForwardRole}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="AUTO">Default Next Level (Based on Template)</SelectItem>
                  <SelectItem value="HR_MANAGER">Human Resources Manager</SelectItem>
                  <SelectItem value="ORG_ADMIN">Organization Administrator</SelectItem>
                  <SelectItem value="IT_ADMIN">IT Administrator</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-mono tracking-wider">COMMENTS FOR NEXT APPROVER</Label>
              <Textarea placeholder="Explain why you are forwarding this..." value={actionReason} onChange={e => setActionReason(e.target.value)} rows={3} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowForwardDialog(false)}>Cancel</Button>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={() => handleProcessAction('FORWARDED')} disabled={isProcessing}>
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : "Forward Request"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* REJECT DIALOG */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader><DialogTitle>Reject Request</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">Please provide a reason for rejecting this request.</p>
            <Textarea placeholder="Rejection reason (Required)..." value={actionReason} onChange={e => setActionReason(e.target.value)} rows={3} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowRejectDialog(false)}>Cancel</Button>
            <Button variant="destructive" onClick={() => handleProcessAction('REJECTED')} disabled={!actionReason.trim() || isProcessing}>
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm Rejection"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}