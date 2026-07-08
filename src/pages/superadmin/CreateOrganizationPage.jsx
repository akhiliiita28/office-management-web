import { useState } from 'react';
import { Building2, Users, Mail, Phone, ChevronRight, ChevronLeft, User, Lock, CheckCircle2, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { SAPageShell, SAPageHeader, SAStagger } from '../../components/superadmin';
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPath';



export default function CreateOrganizationPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const { token } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    industry: '',
    size: '',
    email: '',
    phone: '',
    address: '',
    adminFirstName: '',
    adminLastName: '',
    adminEmail: '',
    adminPassword: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // --- NEW: VALIDATION LOGIC ---
  const validateStep1 = () => {
    if (!formData.name.trim()) { toast.error('Company Name is required'); return false; }
    if (!formData.industry) { toast.error('Please select an Industry'); return false; }
    if (!formData.email.trim()) { toast.error('Business Email is required'); return false; }
    // Basic email format check
    if (!/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/.test(formData.email)) { 
      toast.error('Please enter a valid Business Email'); return false; 
    }
    return true;
  };

  const validateStep2 = () => {
    if (!formData.adminFirstName.trim()) { toast.error('Admin First Name is required'); return false; }
    if (!formData.adminLastName.trim()) { toast.error('Admin Last Name is required'); return false; }
    if (!formData.adminEmail.trim()) { toast.error('Admin Email is required'); return false; }
    if (!/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/.test(formData.adminEmail)) { 
      toast.error('Please enter a valid Admin Email'); return false; 
    }
    if (!formData.adminPassword || formData.adminPassword.length < 6) { 
      toast.error('Temporary Password must be at least 6 characters'); return false; 
    }
    return true;
  };

  const handleNext = () => {
    // Check validation before allowing the step to increment
    if (currentStep === 1 && !validateStep1()) return;
    if (currentStep === 2 && !validateStep2()) return;
    
    setCurrentStep((prev) => Math.min(prev + 1, 3));
  };
  // -----------------------------

  const handlePrev = () => setCurrentStep((prev) => Math.max(prev - 1, 1));

  const handleCreate = async () => {
    // Final safety check just in case
    if (!validateStep1() || !validateStep2()) return;

    setIsLoading(true);
    try {
      await axiosInstance.post(API_PATHS.ORGANIZATIONS.CREATE, formData);

      toast.success('Organization and Admin created successfully!');
      setTimeout(() => navigate('/superadmin/organizations'), 1000);
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Failed to create organization');
    } finally {
      setIsLoading(false);
    }
  };

  const steps = ['Organization Info', 'Admin Setup', 'Review'];
  const progressPercent = ((currentStep - 1) / (steps.length - 1)) * 100;
  const inputClass = 'w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 text-sm text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-900/50';

  const renderStep1 = () => (
    <div className="animate-in slide-in-from-right-4 rounded-2xl border border-gray-200 bg-card p-6 shadow-sm duration-300 md:p-8 dark:border-slate-700">
      <h2 className="mb-6 text-xl font-bold text-foreground">Organization Information</h2>
      <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Company Name *</label>
          <div className="relative">
            <Building2 className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <input name="name" value={formData.name} onChange={handleChange} type="text" placeholder="e.g. Meridian Corp" className={`${inputClass} pl-10 pr-4`} />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Industry *</label>
            <select name="industry" value={formData.industry} onChange={handleChange} className={`${inputClass} px-4`}>
              <option value="">Select industry</option>
              <option value="Technology">Technology</option>
              <option value="Healthcare">Healthcare</option>
              <option value="Finance">Finance</option>
              <option value="Retail">Retail</option>
              <option value="Education">Education</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Company Size</label>
            <div className="relative">
              <Users className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <input name="size" value={formData.size} onChange={handleChange} type="text" placeholder="e.g. 50-200" className={`${inputClass} pl-10 pr-4`} />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Business Email *</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <input name="email" value={formData.email} onChange={handleChange} type="email" placeholder="admin@meridian.com" className={`${inputClass} pl-10 pr-4`} />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Phone Number</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <input name="phone" value={formData.phone} onChange={handleChange} type="tel" placeholder="+1 (555) 000-0000" className={`${inputClass} pl-10 pr-4`} />
            </div>
          </div>
        </div>
      </form>
    </div>
  );

  const renderStep2 = () => (
    <div className="animate-in slide-in-from-right-4 rounded-2xl border border-gray-200 bg-card p-6 shadow-sm duration-300 md:p-8 dark:border-slate-700">
      <h2 className="mb-2 text-xl font-bold text-foreground">Primary Administrator</h2>
      <p className="mb-6 text-sm text-muted-foreground">This user will have full access to manage the organization&apos;s HRMS settings.</p>
      <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">First Name *</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <input name="adminFirstName" value={formData.adminFirstName} onChange={handleChange} type="text" placeholder="Jane" className={`${inputClass} pl-10 pr-4`} />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Last Name *</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <input name="adminLastName" value={formData.adminLastName} onChange={handleChange} type="text" placeholder="Doe" className={`${inputClass} pl-10 pr-4`} />
            </div>
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Admin Email Address *</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <input name="adminEmail" value={formData.adminEmail} onChange={handleChange} type="email" placeholder="jane.doe@meridian.com" className={`${inputClass} pl-10 pr-4`} />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Temporary Password *</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <input name="adminPassword" value={formData.adminPassword} onChange={handleChange} type="password" placeholder="••••••••" className={`${inputClass} pl-10 pr-4`} />
          </div>
        </div>
      </form>
    </div>
  );

  const renderStep3 = () => (
    <div key="step-3" className="animate-in slide-in-from-right-4 space-y-6 duration-300">
      <div className="rounded-2xl border border-gray-200 bg-card p-6 shadow-sm dark:border-slate-700">
        <h3 className="mb-4 border-b border-gray-100 pb-2 text-sm font-bold uppercase tracking-wider text-foreground dark:border-slate-800">Organization Details</h3>
        <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-sm">
          <div><p className="text-muted-foreground">Company Name</p><p className="font-semibold text-foreground">{formData.name || '—'}</p></div>
          <div><p className="text-muted-foreground">Industry</p><p className="font-semibold text-foreground">{formData.industry || '—'}</p></div>
          <div><p className="text-muted-foreground">Business Email</p><p className="font-semibold text-foreground">{formData.email || '—'}</p></div>
        </div>
      </div>
      <div className="rounded-2xl border border-gray-200 bg-card p-6 shadow-sm dark:border-slate-700">
        <h3 className="mb-4 border-b border-gray-100 pb-2 text-sm font-bold uppercase tracking-wider text-foreground dark:border-slate-800">Administrator Details</h3>
        <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-sm">
          <div><p className="text-muted-foreground">Full Name</p><p className="font-semibold text-foreground">{formData.adminFirstName} {formData.adminLastName}</p></div>
          <div><p className="text-muted-foreground">Admin Email</p><p className="font-semibold text-foreground">{formData.adminEmail || '—'}</p></div>
        </div>
      </div>
    </div>
  );

  return (
    <SAPageShell narrow>
      <SAStagger index={0}><SAPageHeader title="Create Organization" subtitle="Onboard a new tenant organization" /></SAStagger>
      
      <SAStagger index={1}>
        <div className="relative flex items-center justify-between mb-6">
          <div className="absolute left-0 top-1/2 -z-10 h-0.5 w-full -translate-y-1/2 bg-gray-200 dark:bg-slate-700">
            <div className="h-full bg-blue-600 transition-all duration-500 ease-out" style={{ width: `${progressPercent}%` }} />
          </div>
          {steps.map((step, index) => (
            <div key={step} className="flex items-center gap-3 bg-background px-2">
              <div className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-bold transition-all duration-300 ${index + 1 === currentStep ? 'scale-110 border-blue-600 bg-blue-600 text-white' : index + 1 < currentStep ? 'border-blue-600 bg-blue-100 text-blue-600' : 'border-gray-300 bg-card text-muted-foreground'}`}>
                {index + 1 < currentStep ? <CheckCircle2 className="h-5 w-5" /> : index + 1}
              </div>
            </div>
          ))}
        </div>
      </SAStagger>

      <div key={currentStep} className="min-h-[300px]">
        {currentStep === 1 && renderStep1()}
        {currentStep === 2 && renderStep2()}
        {currentStep === 3 && renderStep3()}
      </div>

      <div className="flex items-center justify-between pt-4">
        <button onClick={handlePrev} disabled={currentStep === 1} className={`flex items-center gap-2 rounded-xl border border-gray-200 bg-card px-5 py-2.5 text-sm font-semibold text-foreground transition-colors duration-200 ${currentStep === 1 ? 'cursor-not-allowed opacity-50' : 'hover:bg-muted'}`}>
          <ChevronLeft className="h-4 w-4" /> Back
        </button>
        {currentStep < 3 ? (
          <button onClick={handleNext} className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-blue-700">
            Continue <ChevronRight className="h-4 w-4" />
          </button>
        ) : (
          <button onClick={handleCreate} disabled={isLoading} className="flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-emerald-700">
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} Create Organization
          </button>
        )}
      </div>
    </SAPageShell>
  );
}