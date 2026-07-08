import React, { useState, useEffect } from 'react';
import { CheckCircle2, ChevronRight, Check, Loader2, Calendar, AlertTriangle } from 'lucide-react';
import { useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from '@/components/ui/label';
import { Badge } from "@/components/ui/badge";
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPath';

export default function NewRequestPage() {
  const { token } = useSelector((state) => state.auth);
  
  const [step, setStep] = useState(1);
  const [requestTypes, setRequestTypes] = useState([]);
  const [approvedLeaves, setApprovedLeaves] = useState([]); // NEW STATE
  const [selectedType, setSelectedType] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [form, setForm] = useState({ title: '', description: '', startDate: '', endDate: '' });

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch templates and existing requests concurrently
        const [typesRes, myReqsRes] = await Promise.all([
          axiosInstance.get(API_PATHS.REQUESTS.GET_TYPES),
          axiosInstance.get(API_PATHS.REQUESTS.GET_MY_REQUESTS)
        ]);
        
        setRequestTypes(typesRes.data.data.types.filter(t => t.is_active));

        const reqResult = myReqsRes.data;
        // Filter to only show APPROVED leave requests
        const leaves = reqResult.data.requests.filter(
          r => r.status === 'APPROVED' && r.request_type.is_leave_type
        );
        
        // Extract dates from descriptions to show in UI
        const parsedLeaves = leaves.map(l => {
          const match = l.description?.match(/Requested Dates: (\d{4}-\d{2}-\d{2}) to (\d{4}-\d{2}-\d{2})/);
          return {
            id: l.id,
            title: l.title,
            start: match ? match[1] : 'Unknown',
            end: match ? match[2] : 'Unknown'
          };
        }).filter(l => l.start !== 'Unknown');
        
        setApprovedLeaves(parsedLeaves);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to load data');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [token]);

  const typeInfo = requestTypes.find(t => t.id === selectedType);

  const handleNextToReview = () => {
    if (typeInfo?.is_leave_type && (!form.startDate || !form.endDate)) {
      return toast.error("Please select a Start and End date for your leave.");
    }
    if (form.startDate && form.endDate && new Date(form.startDate) > new Date(form.endDate)) {
      return toast.error("Start date cannot be after end date.");
    }
    if (!form.title.trim() && !typeInfo?.is_leave_type) {
      return toast.error("Please provide a title for your request.");
    }
    setStep(3);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      let finalTitle = form.title;
      let finalDescription = form.description;

      if (typeInfo?.is_leave_type) {
        finalTitle = form.title || `${typeInfo.name} Request`;
        finalDescription = `Requested Dates: ${form.startDate} to ${form.endDate}\n\nAdditional Notes: ${form.description}`;
      }

      await axiosInstance.post(API_PATHS.REQUESTS.SUBMIT, {
        request_type_id: typeInfo.id,
        title: finalTitle,
        description: finalDescription,
        startDate: form.startDate, // Sending explicitly for backend overlap check
        endDate: form.endDate      // Sending explicitly for backend overlap check
      });
      
      setSubmitted(true);
      setTimeout(() => {
        setStep(1); setSelectedType(null); setForm({ title: '', description: '', startDate: '', endDate: '' }); setSubmitted(false);
      }, 3000);
    } catch (error) {
      toast.error(error.response?.data?.message || error.message); // This will catch and display our backend overlap error
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <div className="flex justify-center p-10"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-4 animate-in zoom-in duration-500">
        <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center shadow-sm">
          <CheckCircle2 className="w-10 h-10 text-emerald-600" />
        </div>
        <h2 className="text-2xl font-bold text-foreground">Request Submitted</h2>
        <p className="text-muted-foreground text-center max-w-sm">
          Your request has been successfully submitted and routed to your Reporting Manager for approval.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">New Request</h1>
        <p className="text-sm text-muted-foreground mt-1">Select a category and submit a new request</p>
      </div>

      <div className="flex items-center gap-3 text-sm font-medium">
        {['Select Type', 'Details', 'Review'].map((label, index) => {
          const stepNumber = index + 1;
          const isCompleted = step > stepNumber;
          const isActive = step === stepNumber;

          return (
            <div key={label} className="flex items-center gap-3">
              <div className={`flex items-center gap-2 ${isActive ? 'text-primary' : isCompleted ? 'text-emerald-600' : 'text-muted-foreground'}`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${isActive ? 'bg-primary text-primary-foreground' : isCompleted ? 'bg-emerald-100 text-emerald-600' : 'bg-secondary text-muted-foreground'}`}>
                  {isCompleted ? <Check className="w-3.5 h-3.5" /> : stepNumber}
                </div>
                <span className="hidden sm:block">{label}</span>
              </div>
              {stepNumber < 3 && <ChevronRight className="w-4 h-4 text-muted-foreground opacity-50" />}
            </div>
          );
        })}
      </div>

      {step === 1 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {requestTypes.map(type => (
            <button key={type.id} onClick={() => { setSelectedType(type.id); setStep(2); }} className="text-left bg-card border border-border rounded-xl p-6 shadow-sm hover:border-primary/50 hover:ring-1 hover:ring-primary/50 transition-all group">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">{type.name}</h3>
                {type.is_leave_type && <Badge variant="secondary" className="font-mono text-[10px]">Leave Type</Badge>}
              </div>
              <p className="text-sm text-muted-foreground">{type.description || 'Standard service request'}</p>
            </button>
          ))}
        </div>
      )}

      {step === 2 && typeInfo && (
        <div className="bg-card border border-border rounded-xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="p-4 bg-primary/10 border border-primary/20 rounded-lg text-sm">
            <span className="text-muted-foreground">Selected Category: </span><span className="font-bold text-foreground">{typeInfo.name}</span>
          </div>

          {typeInfo.is_leave_type && (
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1 grid grid-cols-2 gap-4 p-5 border rounded-xl bg-secondary/30 h-fit">
                <div className="space-y-2 col-span-2 sm:col-span-1">
                  <Label>Start Date *</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <Input 
                      type="date" 
                      className="pl-9 cursor-pointer" 
                      value={form.startDate} 
                      onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} 
                      onClick={(e) => e.target.showPicker && e.target.showPicker()} 
                    />
                  </div>
                </div>
                <div className="space-y-2 col-span-2 sm:col-span-1">
                  <Label>End Date *</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <Input 
                      type="date" 
                      className="pl-9 cursor-pointer" 
                      value={form.endDate} 
                      onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} 
                      onClick={(e) => e.target.showPicker && e.target.showPicker()} 
                    />
                  </div>
                </div>
              </div>

              {/* NEW VISUAL LIST OF BLOCKED DATES */}
              {approvedLeaves.length > 0 && (
                <div className="md:w-1/3 bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-400 font-semibold text-sm mb-3">
                    <CheckCircle2 className="w-4 h-4" /> Already Approved Leaves
                  </div>
                  <ul className="space-y-2">
                    {approvedLeaves.map(leave => (
                      <li key={leave.id} className="text-xs bg-background p-2 rounded-md border shadow-sm">
                        <div className="font-medium text-foreground truncate" title={leave.title}>{leave.title}</div>
                        <div className="text-emerald-600 dark:text-emerald-500 font-mono mt-1">
                          {leave.start} <span className="text-muted-foreground">to</span> {leave.end}
                        </div>
                      </li>
                    ))}
                  </ul>
                  <p className="text-[10px] text-muted-foreground mt-3 flex gap-1">
                    <AlertTriangle className="w-3 h-3" /> Avoid selecting overlapping dates.
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Request Title / Summary {typeInfo.is_leave_type ? "(Optional)" : "*"}</Label>
              <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder={typeInfo.is_leave_type ? "e.g. Vacation in Hawaii" : "e.g. Need new laptop charger"} />
            </div>

            <div className="space-y-2">
              <Label>Detailed Description</Label>
              <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Please provide full details for your request..." className="h-32" />
            </div>

            <div className="flex gap-4 pt-6 border-t border-border">
              <Button variant="outline" onClick={() => setStep(1)} className="flex-1">Back</Button>
              <Button onClick={handleNextToReview} className="flex-1">Review Request</Button>
            </div>
          </div>
        </div>
      )}

      {step === 3 && typeInfo && (
        <div className="bg-card border border-border rounded-xl p-6 sm:p-8 shadow-sm">
          <h3 className="text-xl font-bold text-foreground mb-6">Review Your Request</h3>
          <div className="space-y-4 text-sm bg-secondary p-6 rounded-lg border border-border mb-8">
            <div className="flex flex-col sm:flex-row sm:justify-between py-2 border-b border-border">
              <span className="text-muted-foreground font-medium mb-1 sm:mb-0">Request Category</span>
              <span className="text-foreground font-semibold">{typeInfo.name}</span>
            </div>
            
            {typeInfo.is_leave_type && (
              <div className="flex flex-col sm:flex-row sm:justify-between py-2 border-b border-border">
                <span className="text-muted-foreground font-medium mb-1 sm:mb-0">Requested Dates</span>
                <span className="text-foreground font-semibold text-primary">{form.startDate} to {form.endDate}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:justify-between py-2 border-b border-border">
              <span className="text-muted-foreground font-medium mb-1 sm:mb-0">Title</span>
              <span className="text-foreground font-semibold">{form.title || `${typeInfo.name} Request`}</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-between py-2">
              <span className="text-muted-foreground font-medium mb-1 sm:mb-0">Description</span>
              <span className="text-foreground text-right max-w-md whitespace-pre-wrap">{form.description || '—'}</span>
            </div>
          </div>

          <div className="flex gap-4">
            <Button variant="outline" onClick={() => setStep(2)} className="flex-1">Edit Details</Button>
            <Button onClick={handleSubmit} disabled={isSubmitting} className="flex-1">
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null} Submit Request
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}