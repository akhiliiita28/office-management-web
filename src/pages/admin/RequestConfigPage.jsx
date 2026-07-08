import React, { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, ArrowRight, Settings, ToggleLeft, ToggleRight, Loader2, Workflow, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPath';

export function RequestConfigPage() {
  const { token } = useSelector((state) => state.auth);

  const [requestTypes, setRequestTypes] = useState([]);
  const [roles, setRoles] = useState([]); 
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Modals
  const [showCreate, setShowCreate] = useState(false);
  const [configModal, setConfigModal] = useState({ isOpen: false, type: null, steps: [] });

  // Creation Form State
  const [formData, setFormData] = useState({
    name: "", code: "", description: "", is_leave_type: false, steps: []
  });

  const handleNameChange = (e) => {
    const val = e.target.value;
    setFormData({ 
      ...formData, 
      name: val, 
      code: val.toUpperCase().replace(/\s+/g, '_').substring(0, 20) 
    });
  };

  const fetchData = async () => {
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      const [reqRes, rolesRes] = await Promise.all([
        axiosInstance.get(API_PATHS.REQUESTS.GET_TYPES),
        axiosInstance.get(API_PATHS.SYSTEM.GET_ROLES)
      ]);
      
      setRequestTypes(reqRes.data.data.types);
      setRoles(rolesRes.data.data.roles);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [token]);

  // --- ACTIONS ---

  const handleCreate = async () => {
    if (!formData.name || !formData.code) return toast.error("Name and Code are required.");
    setIsSubmitting(true);
    try {
      await axiosInstance.post(API_PATHS.REQUESTS.CREATE_TYPE, formData);
      toast.success("Request template created!");
      setShowCreate(false);
      setFormData({ name: "", code: "", description: "", is_leave_type: false, steps: [] });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleStatus = async (id) => {
    try {
      await axiosInstance.patch(API_PATHS.REQUESTS.TOGGLE_TYPE_STATUS(id));
      toast.success("Status updated");
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update status");
    }
  };

  // --- WORKFLOW BUILDER LOGIC ---

  const openConfigModal = (type) => {
    setConfigModal({
      isOpen: true,
      type: type,
      // Load existing steps, or start with 1 empty step
      steps: type.routings?.length > 0 
        ? type.routings.map(r => ({ role_id: r.target_role_id, sla_hours: r.sla_hours || 48 }))
        : [] 
    });
  };

  const handleUpdateStep = (index, field, value) => {
    const newSteps = [...configModal.steps];
    newSteps[index][field] = value;
    setConfigModal({ ...configModal, steps: newSteps });
  };

  const handleAddStep = () => {
    setConfigModal({ ...configModal, steps: [...configModal.steps, { role_id: '', sla_hours: 48 }] });
  };

  const handleRemoveStep = (index) => {
    setConfigModal({ ...configModal, steps: configModal.steps.filter((_, i) => i !== index) });
  };

  const handleSaveWorkflow = async () => {
    if (configModal.steps.length > 0 && configModal.steps.some(s => !s.role_id)) {
      return toast.error("Please select a System Role for all approval levels.");
    }
    
    setIsSubmitting(true);
    try {
      await axiosInstance.patch(API_PATHS.REQUESTS.UPDATE_ROUTINGS(configModal.type.id), { steps: configModal.steps });
      
      toast.success("Workflow configured successfully");
      setConfigModal({ isOpen: false, type: null, steps: [] });
      fetchData(); 
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <div className="flex justify-center p-10"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Request Configuration</h1>
          <p className="text-muted-foreground">Manage service templates and approval routing</p>
        </div>
      </div>

      <Tabs defaultValue="types" className="w-full">
        <TabsList>
          <TabsTrigger value="types">Request Types</TabsTrigger>
          <TabsTrigger value="routing">Routing Rules</TabsTrigger>
        </TabsList>

        <TabsContent value="types" className="pt-4 space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => setShowCreate(true)} className="gap-2">
              <Plus className="w-4 h-4" /> New Request Type
            </Button>
          </div>
          <div className="border rounded-md bg-card">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  {["Code", "Request Type", "Category", "Approval Levels", "Status", "Actions"].map(h => (
                    <TableHead key={h} className="text-[10px] font-mono tracking-wider">{h.toUpperCase()}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {requestTypes.map((rt) => (
                  <TableRow key={rt.id}>
                    <TableCell className="text-xs text-muted-foreground font-mono">{rt.code}</TableCell>
                    <TableCell className="text-sm font-medium text-foreground">{rt.name}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="font-mono text-[10px]">
                        {rt.is_leave_type ? 'Leave' : 'Standard'}
                      </Badge>
                    </TableCell>
                    
                    {/* BUG 1 FIX: Replace "Unconfigured" with Actionable Buttons */}
                    <TableCell>
                      {rt.routings?.length > 0 ? (
                        <div className="flex gap-1 items-center">
                          {rt.routings.map((routing) => (
                            <div key={routing.id} className="w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-[10px] font-mono" title={routing.target_role?.name}>
                              {routing.approval_level}
                            </div>
                          ))}
                          <Button variant="ghost" size="icon" className="h-6 w-6 ml-2" onClick={() => openConfigModal(rt)} title="Edit Workflow">
                            <Edit2 className="w-3.5 h-3.5 text-muted-foreground hover:text-foreground" />
                          </Button>
                        </div>
                      ) : (
                        <Button variant="outline" size="sm" onClick={() => openConfigModal(rt)} className="h-7 text-xs gap-1.5 border-dashed border-blue-300 text-blue-600 bg-blue-50 hover:bg-blue-100 hover:text-blue-700 dark:border-blue-700 dark:bg-blue-900/20 dark:text-blue-400">
                          <Plus className="w-3 h-3" /> Add Approvers
                        </Button>
                      )}
                    </TableCell>

                    <TableCell>
                      <Badge variant={rt.is_active ? "default" : "destructive"} className="font-mono bg-opacity-20 text-emerald-600 bg-emerald-100 hover:bg-emerald-200 data-[variant=destructive]:bg-red-100 data-[variant=destructive]:text-red-700">
                        {rt.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" onClick={() => toggleStatus(rt.id)}>
                          {rt.is_active ? <ToggleRight className="w-5 h-5 text-emerald-500" /> : <ToggleLeft className="w-5 h-5 text-muted-foreground" />}
                        </Button>
                        <Button variant="ghost" size="icon" className="hover:text-red-500"><Trash2 className="w-4 h-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* BUG 2 FIX: Making the Routing Rules Tab Editable & Actionable */}
        <TabsContent value="routing" className="pt-4 space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Review and configure routing rules based on System Roles.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {requestTypes.map(type => (
              <Card key={type.id} className="flex flex-col">
                <CardHeader className="pb-3 border-b border-border bg-muted/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-sm font-semibold">{type.name}</CardTitle>
                      <Badge variant="outline" className="font-mono mt-1 text-[10px]">{type.code}</Badge>
                    </div>
                    <Button variant="secondary" size="sm" className="gap-2 h-8" onClick={() => openConfigModal(type)}>
                      <Settings className="w-3.5 h-3.5" /> Configure
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-4 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    
                    <div className="px-3 py-2 rounded-md bg-secondary border border-border text-xs font-medium text-foreground">
                      <div className="font-mono text-[10px] text-muted-foreground tracking-wider mb-0.5">SUBMITTER</div>
                      Employee
                    </div>
                    
                    <ArrowRight className="w-4 h-4 flex-shrink-0 text-muted-foreground" />
                    
                    {type.is_leave_type && (
                      <React.Fragment>
                        <div className="px-3 py-2 rounded-md bg-blue-50 border border-blue-200 text-xs font-medium text-foreground dark:bg-blue-900/30 dark:border-blue-800">
                          <div className="font-mono text-[10px] text-blue-600 dark:text-blue-400 tracking-wider mb-0.5">LEVEL 1</div>
                          Reporting Manager
                        </div>
                        {type.routings?.length > 0 && <ArrowRight className="w-4 h-4 flex-shrink-0 text-muted-foreground" />}
                      </React.Fragment>
                    )}

                    {type.routings?.map((rule) => (
                      <React.Fragment key={rule.id}>
                        <div className="px-3 py-2 rounded-md bg-blue-50 border border-blue-200 text-xs font-medium text-foreground dark:bg-blue-900/30 dark:border-blue-800">
                          <div className="font-mono text-[10px] text-blue-600 dark:text-blue-400 tracking-wider mb-0.5">
                            LEVEL {type.is_leave_type ? rule.approval_level + 1 : rule.approval_level}
                          </div>
                          {rule.target_role?.name || 'Assigned Role'}
                        </div>
                        <ArrowRight className="w-4 h-4 flex-shrink-0 text-muted-foreground" />
                      </React.Fragment>
                    ))}

                    {(!type.is_leave_type && type.routings?.length === 0) ? (
                       <Button variant="ghost" size="sm" onClick={() => openConfigModal(type)} className="text-xs text-amber-600 hover:text-amber-700 bg-amber-50 hover:bg-amber-100 border border-dashed border-amber-200">
                         + Add Approver Level
                       </Button>
                    ) : (
                      <div className="px-3 py-2 rounded-md bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-700 dark:bg-emerald-900/30 dark:border-emerald-800">
                        <div className="font-mono text-[10px] tracking-wider mb-0.5">TERMINAL</div>
                        Approved
                      </div>
                    )}

                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* WORKFLOW BUILDER DIALOG */}
      <Dialog open={configModal.isOpen} onOpenChange={(open) => !open && setConfigModal({ ...configModal, isOpen: false })}>
        <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Configure Workflow: {configModal.type?.name}</DialogTitle>
            <DialogDescription>Define the sequential System Roles required to approve this request type.</DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {configModal.type?.is_leave_type && (
              <div className="flex gap-3 bg-blue-50 border border-blue-200 text-blue-800 p-4 rounded-md text-sm dark:bg-blue-900/30 dark:border-blue-800 dark:text-blue-300">
                <ShieldAlert className="w-5 h-5 flex-shrink-0" />
                <div>
                  <strong>Dynamic Routing Active:</strong> Because this is a Leave Request, the system will automatically assign Level 1 to the specific employee's <b>Reporting Manager</b>. Use the builder below to add Level 2+ (e.g. HR Manager).
                </div>
              </div>
            )}

            {configModal.steps.length === 0 && !configModal.type?.is_leave_type && (
              <div className="text-center py-8 bg-muted/50 border border-dashed rounded-lg">
                <Workflow className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No approval levels defined.</p>
                <p className="text-xs text-muted-foreground mb-4">Requests will be auto-approved upon submission.</p>
              </div>
            )}

            {configModal.steps.map((step, idx) => (
              <div key={idx} className="flex gap-4 items-end bg-secondary p-4 rounded-lg border border-border">
                <div className="flex flex-col justify-center h-10 w-10 bg-background border rounded-full items-center font-bold text-sm">
                  {configModal.type?.is_leave_type ? idx + 2 : idx + 1}
                </div>
                <div className="flex-1 space-y-1">
                  <Label className="text-xs font-mono tracking-wider">SYSTEM ROLE</Label>
                  <Select value={step.role_id} onValueChange={v => handleUpdateStep(idx, 'role_id', v)}>
                    <SelectTrigger className="bg-background"><SelectValue placeholder="Select System Role..." /></SelectTrigger>
                    <SelectContent>
                      {roles.filter(r => r.code !== 'EMPLOYEE').map(r => (
                        <SelectItem key={r.id} value={r.id}>{r.name} ({r.code})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-24 space-y-1">
                  <Label className="text-xs font-mono tracking-wider">SLA (HRS)</Label>
                  <Input type="number" className="bg-background" value={step.sla_hours} onChange={e => handleUpdateStep(idx, 'sla_hours', e.target.value)} />
                </div>
                <Button variant="ghost" size="icon" onClick={() => handleRemoveStep(idx)} className="text-rose-500 mb-0.5 hover:bg-rose-100 hover:text-rose-700">
                  <Trash2 className="w-4 h-4"/>
                </Button>
              </div>
            ))}

            <Button variant="outline" type="button" className="w-full border-dashed bg-muted/50 hover:bg-muted" onClick={handleAddStep}>
              <Plus className="w-4 h-4 mr-2" /> Add {configModal.steps.length > 0 || configModal.type?.is_leave_type ? 'Next ' : ''}Approval Level
            </Button>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={() => setConfigModal({ ...configModal, isOpen: false })}>Cancel</Button>
            <Button onClick={handleSaveWorkflow} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null} Save Workflow Rules
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* CREATE DIALOG */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent>
          <DialogHeader><DialogTitle>New Request Type</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-xs font-mono tracking-wider">REQUEST TYPE NAME *</Label>
              <Input placeholder="e.g. Parental Leave" value={formData.name} onChange={handleNameChange} />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-mono tracking-wider">UNIQUE CODE *</Label>
              <Input placeholder="PARENTAL_LEAVE" value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-mono tracking-wider">DESCRIPTION</Label>
              <Input placeholder="Brief description of this request type" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
            </div>
            <div className="flex items-center space-x-2 pt-2 border-t">
              <Checkbox id="isLeave" checked={formData.is_leave_type} onCheckedChange={c => setFormData({...formData, is_leave_type: c})} />
              <Label htmlFor="isLeave" className="text-sm font-medium leading-none">This is a Leave Application</Label>
            </div>
            <p className="text-xs text-muted-foreground ml-6">Checking this forces Level 1 approval to automatically route to the employee's Reporting Manager.</p>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null} Create Template
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}