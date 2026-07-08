import React, { useState, useEffect } from "react";
import {
  Users, UserCheck, UserX, Building2, Search, Plus,
  Loader2, Edit2, Shield, MoreVertical, ChevronLeft, ChevronRight
} from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPath';

export default function EmployeesPage() {

  const { token, user } = useSelector((state) => state.auth);
  const isDeptAdmin = user?.role === 'DEPT_ADMIN';

  // Data State
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [managers, setManagers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Pagination
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Create Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '', last_name: '', email: '', password: '',
    employee_code: '', designation: '', department_id: '',
    reporting_manager_id: '', role_code: 'EMPLOYEE'
  });

  // Edit Modal State
  const [showEditModal, setShowEditModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editFormData, setEditFormData] = useState({
    id: '', first_name: '', last_name: '', designation: '', 
    department_id: '', reporting_manager_id: '', role_code: ''
  });

  // Edit Balance Modal State
  const [editBalanceModal, setEditBalanceModal] = useState(false);
  const [isUpdatingBalance, setIsUpdatingBalance] = useState(false);
  const [balanceFormData, setBalanceFormData] = useState({
    employeeId: '', balanceId: '', entitledDays: '', employeeName: '', leaveTypeName: ''
  });

  // FETCH ALL DATA
  const fetchData = async () => {
    try {
      const [empRes, deptRes, mgrRes, rolesRes] = await Promise.all([
        axiosInstance.get(API_PATHS.EMPLOYEES.GET_ALL),
        axiosInstance.get(API_PATHS.DEPARTMENTS.GET_ALL),
        axiosInstance.get(API_PATHS.EMPLOYEES.GET_MANAGERS),
        axiosInstance.get(API_PATHS.SYSTEM.GET_ROLES)
      ]);

      setEmployees(empRes.data.data.employees);
      setDepartments(deptRes.data.data.departments);
      setManagers(mgrRes.data.data.managers);
      setRoles(rolesRes.data.data.roles);

    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load directory data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [token]);

  useEffect(() => {
    if (showAddModal) {
      const fetchNextCode = async () => {
        try {
          const res = await axiosInstance.get(API_PATHS.EMPLOYEES.GET_NEXT_CODE);
          setFormData(prev => ({ ...prev, employee_code: res.data.data.code }));
        } catch (error) {
          toast.error("Failed to generate employee code");
        }
      };
      fetchNextCode();
    }
  }, [showAddModal]);

  // HANDLE CREATE EMPLOYEE
  const handleCreateEmployee = async () => {
    if (!formData.first_name || !formData.email || !formData.password) {
      return toast.error("Please fill in all required fields (Name, Email, Password).");
    }

    setIsSubmitting(true);
    try {
      await axiosInstance.post(API_PATHS.EMPLOYEES.CREATE, formData);

      toast.success("Employee onboarded successfully. Leave balances initialized.");
      setShowAddModal(false);
      setFormData({ first_name: '', last_name: '', email: '', password: '', employee_code: '', designation: '', department_id: '', reporting_manager_id: '', role_code: 'EMPLOYEE' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // HANDLE EDIT EMPLOYEE
  const openEditModal = (emp) => {
    setEditFormData({
      id: emp.id,
      first_name: emp.user.first_name,
      last_name: emp.user.last_name || '',
      designation: emp.designation || '',
      department_id: emp.department_id || '',
      reporting_manager_id: emp.reporting_manager_id || '',
      role_code: emp.user.assigned_system_roles?.[0]?.system_role?.code || 'EMPLOYEE'
    });
    setShowEditModal(true);
  };

  const handleUpdateEmployee = async () => {
    if (!editFormData.first_name) {
      return toast.error("First Name is required.");
    }

    setIsEditing(true);
    try {
      await axiosInstance.patch(API_PATHS.EMPLOYEES.UPDATE(editFormData.id), {
        first_name: editFormData.first_name,
        last_name: editFormData.last_name,
        designation: editFormData.designation,
        department_id: editFormData.department_id || null,
        reporting_manager_id: editFormData.reporting_manager_id || null,
        role_code: editFormData.role_code
      });

      toast.success("Employee profile updated successfully.");
      setShowEditModal(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setIsEditing(false);
    }
  };

  // HANDLE STATUS TOGGLE
  const toggleStatus = async (id) => {
    try {
      await axiosInstance.patch(API_PATHS.EMPLOYEES.TOGGLE_STATUS(id));
      toast.success("Employee access updated");
      fetchData();
    } catch (error) { toast.error(error.response?.data?.message || "Update failed"); }
  };

  // HANDLE LEAVE BALANCE EDIT
  const openEditBalance = (emp, balance) => {
    setBalanceFormData({
      employeeId: emp.id,
      balanceId: balance.id,
      entitledDays: parseFloat(balance.entitled_days),
      employeeName: `${emp.user.first_name} ${emp.user.last_name || ''}`,
      leaveTypeName: balance.request_type.name
    });
    setEditBalanceModal(true);
  };

  const handleUpdateBalance = async () => {
    setIsUpdatingBalance(true);
    try {
      await axiosInstance.patch(API_PATHS.EMPLOYEES.UPDATE_LEAVE_BALANCE(balanceFormData.employeeId, balanceFormData.balanceId), { entitled_days: balanceFormData.entitledDays });

      toast.success("Leave balance updated successfully");
      setEditBalanceModal(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setIsUpdatingBalance(false);
    }
  };

  // FILTER LOGIC
  const filtered = employees.filter(e => {
    const fullName = `${e.user.first_name} ${e.user.last_name}`.toLowerCase();
    const matchSearch = fullName.includes(search.toLowerCase()) ||
      e.employee_code.toLowerCase().includes(search.toLowerCase()) ||
      e.user.email.toLowerCase().includes(search.toLowerCase());
    const matchDept = deptFilter === "All" || e.department_id === deptFilter;
    const matchStatus = statusFilter === "All" || (statusFilter === "Active" ? e.user.is_active : !e.user.is_active);
    return matchSearch && matchDept && matchStatus;
  });

  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const stats = {
    total: employees.length,
    active: employees.filter(e => e.user.is_active).length,
    inactive: employees.filter(e => !e.user.is_active).length,
    depts: departments.length
  };

  if (isLoading) return <div className="flex justify-center p-10"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Workforce Directory</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage employees, system roles, and leave balances.</p>
        </div>

        {!isDeptAdmin && (
          <Button className="gap-2" onClick={() => setShowAddModal(true)}>
            <Plus className="w-4 h-4" /> Onboard Employee
          </Button>
        )}

      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardContent className="p-4 flex items-center justify-between"><div className="space-y-1"><p className="text-xs font-mono text-muted-foreground">TOTAL</p><p className="text-2xl font-bold text-foreground">{stats.total}</p></div><Users className="w-8 h-8 text-blue-500 opacity-20" /></CardContent></Card>
        <Card><CardContent className="p-4 flex items-center justify-between"><div className="space-y-1"><p className="text-xs font-mono text-muted-foreground">ACTIVE</p><p className="text-2xl font-bold text-emerald-600">{stats.active}</p></div><UserCheck className="w-8 h-8 text-emerald-500 opacity-20" /></CardContent></Card>
        <Card><CardContent className="p-4 flex items-center justify-between"><div className="space-y-1"><p className="text-xs font-mono text-muted-foreground">INACTIVE</p><p className="text-2xl font-bold text-red-600">{stats.inactive}</p></div><UserX className="w-8 h-8 text-red-500 opacity-20" /></CardContent></Card>
        <Card><CardContent className="p-4 flex items-center justify-between"><div className="space-y-1"><p className="text-xs font-mono text-muted-foreground">DEPARTMENTS</p><p className="text-2xl font-bold text-foreground">{stats.depts}</p></div><Building2 className="w-8 h-8 text-purple-500 opacity-20" /></CardContent></Card>
      </div>

      <Tabs defaultValue="employees" className="w-full">
        <TabsList>
          <TabsTrigger value="employees">Employees</TabsTrigger>
          <TabsTrigger value="roles">System Roles</TabsTrigger>
        </TabsList>

        <TabsContent value="employees" className="space-y-4 pt-4">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
              <Input className="pl-9" placeholder="Search name, ID, or email..." value={search} onChange={e => { setSearch(e.target.value); setCurrentPage(1); }} />
            </div>
            <Select value={deptFilter} onValueChange={(v) => { setDeptFilter(v); setCurrentPage(1); }}>
              <SelectTrigger className="w-[180px]"><SelectValue placeholder="All Departments" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Departments</SelectItem>
                {departments.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setCurrentPage(1); }}>
              <SelectTrigger className="w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Status</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="border rounded-md bg-card">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  {["Code", "Employee", "Department", "Role & Manager", "Annual Balance", "Status", "Last Login", "Actions"].map(h => (
                    <TableHead key={h} className="text-[10px] font-mono tracking-wider">{h.toUpperCase()}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginated.length === 0 ? (
                  <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">No employees found.</TableCell></TableRow>
                ) : (
                  paginated.map(emp => {
                    const annualLeave = emp.leave_balances?.find(b => b.request_type.name.toLowerCase().includes('annual')) || emp.leave_balances?.[0];
                    const remainingDays = annualLeave ? (parseFloat(annualLeave.entitled_days) - parseFloat(annualLeave.used_days)) : 'N/A';
                    const rolesText = emp.user.assigned_system_roles?.map(r => r.system_role.name).join(', ') || 'N/A';

                    return (
                      <TableRow key={emp.id} className="hover:bg-muted/50">
                        <TableCell className="text-xs font-mono">{emp.employee_code}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
                              {emp.user.first_name[0]}{emp.user.last_name?.[0]}
                            </div>
                            <div>
                              <p className="font-semibold text-foreground">{emp.user.first_name} {emp.user.last_name}</p>
                              <p className="text-xs text-muted-foreground">{emp.user.email}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-mono bg-secondary text-xs">{emp.department?.name || 'Unassigned'}</Badge>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm font-medium">{rolesText}</p>
                          <p className="text-xs text-muted-foreground">Mgr: {emp.reporting_manager?.user.first_name || 'None'}</p>
                        </TableCell>
                        <TableCell>
                          {remainingDays !== 'N/A' ? (
                            <div className="flex items-center gap-2">
                              <div className="flex items-baseline gap-1">
                                <span className="font-bold text-emerald-600">{remainingDays}d</span>
                                <span className="text-xs text-muted-foreground">/ {parseFloat(annualLeave.entitled_days)}d</span>
                              </div>
                              <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-primary" onClick={() => openEditBalance(emp, annualLeave)}>
                                <Edit2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-xs">N/A</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant={emp.user.is_active ? "default" : "destructive"} className="font-mono bg-opacity-20 text-emerald-600 bg-emerald-100 hover:bg-emerald-200 data-[variant=destructive]:bg-red-100 data-[variant=destructive]:text-red-700">
                            {emp.user.is_active ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground font-mono">
                          {emp.user.last_login_at ? new Date(emp.user.last_login_at).toLocaleDateString() : 'Never'}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreVertical className="w-4 h-4" /></Button></DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => openEditModal(emp)}>
                                <Edit2 className="w-4 h-4 mr-2" /> Edit Profile
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => toggleStatus(emp.id)}>
                                {emp.user.is_active ? <UserX className="w-4 h-4 mr-2" /> : <UserCheck className="w-4 h-4 mr-2" />}
                                {emp.user.is_active ? "Deactivate User" : "Activate User"}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-end gap-2 p-4 border-t">
                <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                  <ChevronLeft className="w-4 h-4 mr-1" /> Prev
                </Button>
                <div className="text-sm text-muted-foreground font-mono">
                  Page {currentPage} of {totalPages}
                </div>
                <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                  Next <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="roles" className="pt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {roles.map(r => (
              <Card key={r.id}>
                <CardHeader className="pb-3 flex flex-row items-center gap-3">
                  <Shield className="w-8 h-8 text-primary opacity-80" />
                  <div>
                    <CardTitle className="text-sm font-semibold">{r.name}</CardTitle>
                    <p className="text-xs font-mono text-muted-foreground">{r.code}</p>
                  </div>
                </CardHeader>
                <CardContent><p className="text-sm text-muted-foreground">{r.description}</p></CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* CREATE EMPLOYEE MODAL */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Onboard New Employee</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label className="text-xs font-mono">FIRST NAME *</Label><Input value={formData.first_name} onChange={e => setFormData({ ...formData, first_name: e.target.value })} /></div>
              <div className="space-y-2"><Label className="text-xs font-mono">LAST NAME</Label><Input value={formData.last_name} onChange={e => setFormData({ ...formData, last_name: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label className="text-xs font-mono">EMAIL *</Label><Input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} /></div>
              <div className="space-y-2"><Label className="text-xs font-mono">TEMPORARY PASSWORD *</Label><Input type="password" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4 border-t pt-4">
              <div className="space-y-2"><Label className="text-xs font-mono">EMPLOYEE CODE (AUTO-GENERATED)</Label><Input placeholder="Loading..." value={formData.employee_code} readOnly disabled className="bg-secondary" /></div>
              <div className="space-y-2"><Label className="text-xs font-mono">DESIGNATION</Label><Input placeholder="e.g. Software Engineer" value={formData.designation} onChange={e => setFormData({ ...formData, designation: e.target.value })} /></div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-mono">SYSTEM ROLE *</Label>
              <Select value={formData.role_code} onValueChange={v => setFormData({ ...formData, role_code: v })}>
                <SelectTrigger><SelectValue placeholder="Select system role" /></SelectTrigger>
                <SelectContent>{roles.map(r => <SelectItem key={r.code} value={r.code}>{r.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs font-mono">DEPARTMENT</Label>
                <Select value={formData.department_id} onValueChange={v => setFormData({ ...formData, department_id: v })}>
                  <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                  <SelectContent>{departments.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-mono">REPORTING MANAGER</Label>
                <Select value={formData.reporting_manager_id} onValueChange={v => setFormData({ ...formData, reporting_manager_id: v })}>
                  <SelectTrigger><SelectValue placeholder="Select manager" /></SelectTrigger>
                  <SelectContent>{managers.map(m => <SelectItem key={m.id} value={m.id}>{m.user.first_name} {m.user.last_name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button onClick={handleCreateEmployee} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null} Onboard Employee
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* EDIT EMPLOYEE MODAL */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Edit Employee Profile</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label className="text-xs font-mono">FIRST NAME *</Label><Input value={editFormData.first_name} onChange={e => setEditFormData({ ...editFormData, first_name: e.target.value })} /></div>
              <div className="space-y-2"><Label className="text-xs font-mono">LAST NAME</Label><Input value={editFormData.last_name} onChange={e => setEditFormData({ ...editFormData, last_name: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4 border-t pt-4">
              <div className="space-y-2">
                <Label className="text-xs font-mono">DESIGNATION</Label>
                <Input placeholder="e.g. Software Engineer" value={editFormData.designation} onChange={e => setEditFormData({ ...editFormData, designation: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-mono">SYSTEM ROLE *</Label>
                <Select value={editFormData.role_code} onValueChange={v => setEditFormData({ ...editFormData, role_code: v })}>
                  <SelectTrigger><SelectValue placeholder="Select system role" /></SelectTrigger>
                  <SelectContent>{roles.map(r => <SelectItem key={r.code} value={r.code}>{r.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs font-mono">DEPARTMENT</Label>
                <Select value={editFormData.department_id} onValueChange={v => setEditFormData({ ...editFormData, department_id: v === "none" ? "" : v })}>
                  <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">-- None --</SelectItem>
                    {departments.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-mono">REPORTING MANAGER</Label>
                <Select value={editFormData.reporting_manager_id} onValueChange={v => setEditFormData({ ...editFormData, reporting_manager_id: v === "none" ? "" : v })}>
                  <SelectTrigger><SelectValue placeholder="Select manager" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">-- None --</SelectItem>
                    {managers.map(m => (
                       m.id !== editFormData.id && <SelectItem key={m.id} value={m.id}>{m.user.first_name} {m.user.last_name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowEditModal(false)}>Cancel</Button>
            <Button onClick={handleUpdateEmployee} disabled={isEditing}>
              {isEditing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null} Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* EDIT LEAVE BALANCE MODAL */}
      <Dialog open={editBalanceModal} onOpenChange={setEditBalanceModal}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Adjust Leave Allowance</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-1">
              <p className="text-sm font-medium">{balanceFormData.employeeName}</p>
              <p className="text-xs text-muted-foreground">Adjusting: {balanceFormData.leaveTypeName}</p>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-mono">TOTAL ENTITLED DAYS</Label>
              <Input
                type="number"
                step="0.5"
                value={balanceFormData.entitledDays}
                onChange={(e) => setBalanceFormData({ ...balanceFormData, entitledDays: e.target.value })}
              />
              <p className="text-xs text-muted-foreground mt-1">This updates the total available allowance for the year.</p>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setEditBalanceModal(false)}>Cancel</Button>
            <Button onClick={handleUpdateBalance} disabled={isUpdatingBalance}>
              {isUpdatingBalance && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}