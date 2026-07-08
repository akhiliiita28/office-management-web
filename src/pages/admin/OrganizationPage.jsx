import React, { useState, useEffect } from "react";
import { Plus, Edit2, ChevronRight, ChevronDown, Building2, User, Users as UsersIcon, Settings, Globe, Clock, Shield, Save, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { Textarea } from "@/components/ui/textarea";
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPath';

// Tree Node for Hierarchy View
function TreeNode({ dept, allDepts, level }) {
  const [open, setOpen] = useState(level === 0);
  const children = allDepts.filter(d => d.parent_id === dept.id); // Assuming future parent_id relation

  return (
    <div>
      <div
        className="flex items-center gap-3 py-3 px-4 border-b border-border hover:bg-muted/50 transition-colors cursor-pointer"
        style={{ paddingLeft: `${16 + level * 32}px` }}
        onClick={() => setOpen(o => !o)}
      >
        {children?.length > 0
          ? (open ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />)
          : <div className="w-4 h-4" />}
        <Building2 className={`w-4.5 h-4.5 ${level === 0 ? "text-primary" : "text-muted-foreground"}`} />
        <div className="flex-1 min-w-0">
          <span className="text-sm font-medium text-foreground">{dept.name}</span>
          <span className="ml-3 text-xs text-muted-foreground font-mono">
            Head: {dept.admins?.length > 0 ? `${dept.admins[0].employee.user.first_name} ${dept.admins[0].employee.user.last_name}` : "Not Assigned"}
          </span>
        </div>
        <div className="flex items-center gap-4 mr-2">
          <div className="flex items-center gap-1.5">
            <UsersIcon className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-xs text-muted-foreground font-mono">{dept._count?.employees || 0}</span>
          </div>
          <Badge variant={dept.is_active ? "default" : "destructive"} className="font-mono bg-opacity-20 text-emerald-600 bg-emerald-100 hover:bg-emerald-200 data-[variant=destructive]:bg-red-100 data-[variant=destructive]:text-red-700">
            {dept.is_active ? "Active" : "Inactive"}
          </Badge>
        </div>
      </div>
      {open && children?.map(child => (
        <TreeNode key={child.id} dept={child} allDepts={allDepts} level={level + 1} />
      ))}
    </div>
  );
}

export function OrganizationPage() {
  const { token, user } = useSelector((state) => state.auth);
  
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Modals
  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [newDeptData, setNewDeptData] = useState({ name: "", description: "" });
  const [editDeptData, setEditDeptData] = useState({ id: "", name: "", description: "", head_employee_id: null });

  // 1. Fetch Data
  const fetchData = async () => {
    try {
      const [deptRes, empRes] = await Promise.all([
        axiosInstance.get(API_PATHS.DEPARTMENTS.GET_ALL),
        axiosInstance.get(API_PATHS.EMPLOYEES.GET_ALL)
      ]);
      setDepartments(deptRes.data.data.departments);
      setEmployees(empRes.data.data.employees);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load organization data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  // 2. Create Department
  const handleCreateDepartment = async () => {
    if (!newDeptData.name) return toast.error("Department name is required");
    setIsSubmitting(true);
    
    try {
      await axiosInstance.post(API_PATHS.DEPARTMENTS.CREATE, newDeptData);
      
      toast.success("Department created!");
      setShowCreate(false);
      setNewDeptData({ name: "", description: "" });
      fetchData(); // Refresh list
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Error creating department");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 3. Edit Department
  const openEditModal = (dept) => {
    setEditDeptData({
      id: dept.id,
      name: dept.name,
      description: dept.description || "",
      head_employee_id: dept.admins?.length > 0 ? dept.admins[0].employee_id : null
    });
    setShowEdit(true);
  };

  const handleEditDepartment = async () => {
    if (!editDeptData.name) return toast.error("Department name is required");
    setIsSubmitting(true);
    
    try {
      await axiosInstance.patch(API_PATHS.DEPARTMENTS.UPDATE(editDeptData.id), {
        name: editDeptData.name,
        description: editDeptData.description,
        head_employee_id: editDeptData.head_employee_id
      });
      
      toast.success("Department updated successfully!");
      setShowEdit(false);
      fetchData(); // Refresh list
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Error updating department");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 4. Toggle Active Status
  const handleToggleStatus = async (deptId, currentStatus) => {
    try {
      await axiosInstance.patch(API_PATHS.DEPARTMENTS.UPDATE(deptId), { is_active: !currentStatus });
      
      toast.success(`Department ${!currentStatus ? 'Activated' : 'Deactivated'}`);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update status");
    }
  };

  if (isLoading) {
    return <div className="flex justify-center p-10"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Organization Structure</h1>
          <p className="text-muted-foreground">Manage your organization's departments and settings.</p>
        </div>
      </div>

      <Tabs defaultValue="departments" className="w-full">
        <TabsList>
          <TabsTrigger value="departments">Departments</TabsTrigger>
          <TabsTrigger value="overview">Overview</TabsTrigger>
        </TabsList>

        <TabsContent value="departments" className="space-y-4 pt-4">
          <Tabs defaultValue="cards" className="w-full">
            <div className="flex items-center justify-between">
              <TabsList>
                <TabsTrigger value="cards">Cards View</TabsTrigger>
                <TabsTrigger value="hierarchy">Hierarchy Tree</TabsTrigger>
              </TabsList>
              <Button onClick={() => setShowCreate(true)} className="gap-2">
                <Plus className="w-4 h-4" /> New Department
              </Button>
            </div>

            <TabsContent value="cards" className="pt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {departments.map(d => {
                  const headName = d.admins?.length > 0 
                    ? `${d.admins[0].employee.user.first_name} ${d.admins[0].employee.user.last_name}` 
                    : "Not Assigned";

                  return (
                    <Card key={d.id}>
                      <CardContent className="p-5">
                        <div className="flex items-start justify-between mb-4">
                          <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center">
                            <Building2 className="w-5 h-5 text-primary" />
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={d.is_active ? "outline" : "destructive"} className={d.is_active ? "font-mono border-emerald-200 text-emerald-600 bg-emerald-50" : "font-mono"}>
                              {d.is_active ? "Active" : "Inactive"}
                            </Badge>
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditModal(d)}>
                              <Edit2 className="w-4 h-4 text-muted-foreground" />
                            </Button>
                          </div>
                        </div>
                        
                        <h3 className="text-base font-semibold text-foreground">{d.name}</h3>
                        <p className="text-xs text-muted-foreground mb-3 truncate">{d.description || 'No description provided.'}</p>
                        
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">Head: <span className="text-foreground">{headName}</span></span>
                          </div>
                          <div className="flex items-center gap-2">
                            <UsersIcon className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground"><span className="text-foreground font-mono">{d._count.employees}</span> employees</span>
                          </div>
                        </div>
                        
                        <div className="mt-4 flex gap-2">
                          <Button 
                            variant={d.is_active ? "destructive" : "default"} 
                            className="flex-1"
                            onClick={() => handleToggleStatus(d.id, d.is_active)}
                          >
                            {d.is_active ? "Deactivate" : "Activate"}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
                {departments.length === 0 && (
                  <div className="col-span-full p-8 text-center text-muted-foreground border rounded-xl border-dashed">
                    No departments found. Create your first one to get started!
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="hierarchy" className="pt-4">
              <Card className="overflow-hidden border-border bg-card">
                <div className="px-4 py-3 border-b border-border bg-muted/50 flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground font-mono tracking-widest">REPORTING HIERARCHY</span>
                  <span className="text-xs text-muted-foreground font-mono">Click rows to expand / collapse</span>
                </div>
                <div>
                  {departments.map(d => (
                    <TreeNode key={d.id} dept={d} allDepts={departments} level={0} />
                  ))}
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        </TabsContent>

        <TabsContent value="overview" className="pt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground font-mono tracking-widest">TOTAL DEPARTMENTS</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{departments.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground font-mono tracking-widest">TOTAL EMPLOYEES</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">
                  {departments.reduce((sum, d) => sum + (d._count?.employees || 0), 0).toLocaleString()}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground font-mono tracking-widest">CURRENT USER</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{user?.first_name} {user?.last_name}</div>
                <div className="text-xs text-muted-foreground mt-1">Role: {user?.role}</div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* CREATE DEPARTMENT MODAL */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Department</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-xs font-mono text-muted-foreground tracking-wider">DEPARTMENT NAME *</Label>
              <Input 
                placeholder="e.g. Engineering" 
                value={newDeptData.name}
                onChange={(e) => setNewDeptData({...newDeptData, name: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-mono text-muted-foreground tracking-wider">DESCRIPTION</Label>
              <Textarea 
                placeholder="What does this department do?" 
                value={newDeptData.description}
                onChange={(e) => setNewDeptData({...newDeptData, description: e.target.value})}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button onClick={handleCreateDepartment} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Create Department
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* EDIT DEPARTMENT MODAL */}
      <Dialog open={showEdit} onOpenChange={setShowEdit}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Department</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-xs font-mono text-muted-foreground tracking-wider">DEPARTMENT NAME *</Label>
              <Input 
                placeholder="e.g. Engineering" 
                value={editDeptData.name}
                onChange={(e) => setEditDeptData({...editDeptData, name: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-mono text-muted-foreground tracking-wider">DESCRIPTION</Label>
              <Textarea 
                placeholder="What does this department do?" 
                value={editDeptData.description}
                onChange={(e) => setEditDeptData({...editDeptData, description: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-mono text-muted-foreground tracking-wider">DEPARTMENT HEAD (DEPT ADMIN)</Label>
              <Select 
                value={editDeptData.head_employee_id || "none"} 
                onValueChange={(val) => setEditDeptData({...editDeptData, head_employee_id: val === "none" ? null : val})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select an employee" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">-- No Department Head --</SelectItem>
                  {employees.map(emp => (
                    <SelectItem key={emp.id} value={emp.id}>
                      {emp.user.first_name} {emp.user.last_name} ({emp.employee_code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-[10px] text-muted-foreground">Assigning a head will automatically grant them Dept Admin privileges.</p>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowEdit(false)}>Cancel</Button>
            <Button onClick={handleEditDepartment} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}