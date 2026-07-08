import React, { useEffect, useState } from 'react';
import { Shield, User, Mail, Phone, Briefcase, Building2, Loader2, Edit2 } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { toast } from 'react-hot-toast';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPath';

export default function ProfilePage() {
  const { token, user } = useSelector((state) => state.auth);
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Edit State
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({ first_name: '', last_name: '', phone: '' });

  const fetchProfile = async () => {
    try {
      const res = await axiosInstance.get(API_PATHS.EMPLOYEES.GET_ME);
      setProfile(res.data.data.profile);
      setFormData({
        first_name: res.data.data.profile.user.first_name || '',
        last_name: res.data.data.profile.user.last_name || '',
        phone: res.data.data.profile.user.phone || ''
      });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load profile");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchProfile(); }, [token]);

  const handleUpdateProfile = async () => {
    if (!formData.first_name) return toast.error("First name is required");
    
    setIsSubmitting(true);
    try {
      await axiosInstance.patch(API_PATHS.EMPLOYEES.UPDATE_ME, formData);
      
      toast.success("Profile updated successfully");
      setIsEditing(false);
      fetchProfile(); // Refresh data
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <div className="flex justify-center p-10"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  if (!profile) return <div className="text-center text-muted-foreground">Profile not found.</div>;

  const initials = `${profile.user.first_name?.[0] || ''}${profile.user.last_name?.[0] || ''}`.toUpperCase();
  const managerName = profile.reporting_manager ? `${profile.reporting_manager.user.first_name} ${profile.reporting_manager.user.last_name}` : 'Not Assigned';

  return (
    <div className="space-y-6 max-w-4xl pb-10 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">My Profile</h1>
          <p className="text-sm text-muted-foreground mt-1">View and manage your personal information.</p>
        </div>
        <Button className="gap-2" onClick={() => setIsEditing(true)}>
          <Edit2 className="w-4 h-4" /> Edit Profile
        </Button>
      </div>

      <Card>
        <CardContent className="p-6 flex items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold shadow-sm shrink-0">
            {initials}
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground">{profile.user.first_name} {profile.user.last_name}</h2>
            <p className="text-sm text-muted-foreground mt-1">{profile.designation || 'Standard Employee'}</p>
            <div className="flex items-center gap-1.5 mt-2 text-primary bg-primary/10 px-2.5 py-1 rounded-md w-fit text-xs font-semibold border border-primary/20 font-mono">
              <Shield className="w-3.5 h-3.5" />
              {user.role}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label>First Name</Label>
            <div className="relative">
              <User className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <Input readOnly value={profile.user.first_name} className="pl-9 bg-secondary" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Last Name</Label>
            <div className="relative">
              <User className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <Input readOnly value={profile.user.last_name || '—'} className="pl-9 bg-secondary" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Email Address</Label>
            <div className="relative">
              <Mail className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <Input readOnly value={profile.user.email} className="pl-9 bg-secondary" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Phone Number</Label>
            <div className="relative">
              <Phone className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <Input readOnly value={profile.user.phone || '—'} className="pl-9 bg-secondary" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Organization Details</CardTitle>
          <p className="text-sm text-muted-foreground">These details are managed by your HR department.</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4 py-3 border-b border-border">
            <Building2 className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="text-xs font-medium text-muted-foreground font-mono tracking-wider mb-0.5">DEPARTMENT</p>
              <p className="text-sm text-foreground">{profile.department?.name || 'Unassigned'}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 py-3 border-b border-border">
            <Briefcase className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="text-xs font-medium text-muted-foreground font-mono tracking-wider mb-0.5">EMPLOYEE CODE</p>
              <p className="text-sm text-foreground font-mono">{profile.employee_code}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 py-3">
            <User className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="text-xs font-medium text-muted-foreground font-mono tracking-wider mb-0.5">REPORTING MANAGER</p>
              <p className="text-sm text-foreground">{managerName}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* EDIT PROFILE DIALOG */}
      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>First Name</Label>
              <Input value={formData.first_name} onChange={e => setFormData({...formData, first_name: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Last Name</Label>
              <Input value={formData.last_name} onChange={e => setFormData({...formData, last_name: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Phone Number</Label>
              <Input value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="+1 (555) 000-0000" />
            </div>
            <p className="text-xs text-muted-foreground mt-4">
              To change your Email, Designation, or Department, please contact your HR Manager.
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
            <Button onClick={handleUpdateProfile} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null} Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}