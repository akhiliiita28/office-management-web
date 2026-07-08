import { Shield, User, Mail, Phone, Briefcase, MapPin, Building2, Save } from 'lucide-react';

export default function UserProfile() {
  // Dummy data matching your mockup
  const user = {
    firstName: 'Alex',
    lastName: 'Morgan',
    email: 'alex.morgan@company.com',
    phone: '+1 (555) 234-5678',
    designation: 'Senior Engineering Manager',
    location: 'New York, USA',
    role: 'Reporting Manager',
    initials: 'AM',
    department: 'Product Engineering',
    reportingManager: 'Sarah Johnson'
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-4xl pb-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Profile</h1>
        <p className="text-sm text-gray-500 mt-2">Manage your personal information and account settings.</p>
      </div>

      {/* Header Card */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 flex items-center gap-6 shadow-sm">
        <div className="w-20 h-20 rounded-full bg-blue-600 text-white flex items-center justify-center text-2xl font-bold shadow-sm shrink-0">
          {user.initials}
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">{user.firstName} {user.lastName}</h2>
          <p className="text-sm text-gray-500 mt-1">{user.designation}</p>
          <div className="flex items-center gap-1.5 mt-2 text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md w-fit text-xs font-semibold border border-blue-100">
            <Shield className="w-3.5 h-3.5" />
            {user.role}
          </div>
        </div>
      </div>

      {/* Form Card (Editable) */}
      <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Personal Information</h3>
        
        <form className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">First Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="text" defaultValue={user.firstName} className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-shadow" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Last Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="text" defaultValue={user.lastName} className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-shadow" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="email" defaultValue={user.email} className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-shadow" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Phone Number</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="text" defaultValue={user.phone} className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-shadow" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Designation</label>
            <div className="relative">
              <Briefcase className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="text" defaultValue={user.designation} className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-shadow" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Location</label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="text" defaultValue={user.location} className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-shadow" />
            </div>
          </div>
        </form>
      </div>

      {/* Organisation Details Card (Read-Only) */}
      <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900">Organisation Details</h3>
        <p className="text-sm text-gray-500 mt-1 mb-6">These details are managed by HR and cannot be edited here.</p>
        
        <div className="space-y-4">
          <div className="flex items-center gap-4 py-3 border-b border-gray-100">
            <Building2 className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-xs font-medium text-gray-500 mb-0.5">Department</p>
              <p className="text-sm text-gray-900">{user.department}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 py-3">
            <User className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-xs font-medium text-gray-500 mb-0.5">Reporting Manager</p>
              <p className="text-sm text-gray-900">{user.reportingManager}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="pt-2 flex justify-start">
        <button className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2">
          <Save className="w-4 h-4" />
          Save Changes
        </button>
      </div>
    </div>
  );
}