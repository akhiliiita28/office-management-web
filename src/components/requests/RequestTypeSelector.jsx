import { useState } from 'react';
import { CheckCircle2, ChevronRight, Check } from 'lucide-react';

// Added routingPreview to match your provided data
const requestTypes = [
  { id: 'leave', title: 'Leave', desc: 'Annual, medical, or personal leave', routingPreview: 'Reporting Manager → HR Department' },
  { id: 'wfh', title: 'Work From Home', desc: 'Remote work arrangement for a day/period', routingPreview: 'Reporting Manager → Department Head' },
  { id: 'training', title: 'Training', desc: 'Learning & development program enrollment', routingPreview: 'Reporting Manager → L&D Department' },
  { id: 'travel', title: 'Travel', desc: 'Business travel request and reimbursement', routingPreview: 'Reporting Manager → Finance Department' },
  { id: 'equipment', title: 'Equipment', desc: 'Hardware or software resource request', routingPreview: 'Reporting Manager → IT Department' },
  { id: 'other', title: 'Other', desc: 'Any other workplace request', routingPreview: 'Reporting Manager → HR Department' },
];

export default function RequestTypeSelector() {
  const [step, setStep] = useState(1);
  const [selectedType, setSelectedType] = useState(null);
  const [form, setForm] = useState({ startDate: '', endDate: '', reason: '', priority: 'Normal' });
  const [submitted, setSubmitted] = useState(false);

  const typeInfo = requestTypes.find(t => t.id === selectedType);

  function handleSubmit() {
    // Simulate API call
    setSubmitted(true);
    setTimeout(() => {
      // Reset form after 3 seconds for demo purposes
      setStep(1);
      setSelectedType(null);
      setForm({ startDate: '', endDate: '', reason: '', priority: 'Normal' });
      setSubmitted(false);
    }, 3000);
  }

  // --- SUCCESS STATE ---
  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-4 animate-in zoom-in duration-500">
        <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center shadow-sm">
          <CheckCircle2 className="w-10 h-10 text-emerald-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Request Submitted</h2>
        <p className="text-gray-500 text-center max-w-sm">
          Your <span className="font-semibold text-gray-700">{typeInfo?.title}</span> request has been successfully submitted and is now pending review.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">New Request</h1>
        <p className="text-sm text-gray-500 mt-2">Submit a new workplace request</p>
      </div>

      {/* Stepper matching your Figma design */}
      <div className="flex items-center gap-3 text-sm font-medium">
        {['Select Type', 'Details', 'Review'].map((label, index) => {
          const stepNumber = index + 1;
          const isCompleted = step > stepNumber;
          const isActive = step === stepNumber;
          
          return (
            <div key={label} className="flex items-center gap-3">
              <div className={`flex items-center gap-2 ${isActive ? 'text-blue-600' : isCompleted ? 'text-emerald-600' : 'text-gray-400'}`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                  isActive ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20' 
                  : isCompleted ? 'bg-emerald-100 text-emerald-600' 
                  : 'bg-gray-100 text-gray-400'
                }`}>
                  {isCompleted ? <Check className="w-3.5 h-3.5" /> : stepNumber}
                </div>
                <span className="hidden sm:block">{label}</span>
              </div>
              {stepNumber < 3 && <ChevronRight className="w-4 h-4 text-gray-300" />}
            </div>
          );
        })}
      </div>

      {/* --- STEP 1: SELECT TYPE --- */}
      {step === 1 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in slide-in-from-right-4 duration-300">
          {requestTypes.map(type => (
            <button
              key={type.id}
              onClick={() => { setSelectedType(type.id); setStep(2); }}
              className="text-left bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-blue-300 hover:ring-1 hover:ring-blue-600 transition-all group"
            >
              <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">{type.title}</h3>
              <p className="text-sm text-gray-500 mt-1">{type.desc}</p>
            </button>
          ))}
        </div>
      )}

      {/* --- STEP 2: DETAILS --- */}
      {step === 2 && typeInfo && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 shadow-sm animate-in slide-in-from-right-4 duration-300">
          
          {/* Blue Info Box matching image_4a031f.png */}
          <div className="p-4 bg-blue-50/50 border border-blue-100 rounded-xl text-sm mb-8">
            <div className="flex gap-1.5">
              <span className="text-gray-500">Type:</span>
              <span className="font-bold text-gray-900">{typeInfo.title}</span>
            </div>
            <p className="text-xs text-gray-500 mt-1.5">Routing: {typeInfo.routingPreview}</p>
          </div>

          <div className="space-y-6">
            {/* Dates Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Start Date</label>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-shadow"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">End Date</label>
                <input
                  type="date"
                  value={form.endDate}
                  onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-shadow"
                />
              </div>
            </div>

            {/* Priority */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Priority</label>
              <select
                value={form.priority}
                onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-shadow"
              >
                <option value="Normal">Normal</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>

            {/* Reason */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Reason / Details</label>
              <textarea
                value={form.reason}
                onChange={e => setForm(f => ({ ...f, reason: e.target.value }))}
                placeholder="Please provide details for your request..."
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm bg-white text-gray-900 resize-none h-32 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-shadow placeholder:text-gray-400"
              />
            </div>

            {/* Form Buttons */}
            <div className="flex gap-4 pt-4 border-t border-gray-100">
              <button 
                onClick={() => setStep(1)} 
                className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-700 font-semibold text-sm hover:bg-gray-200 transition-colors"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={!form.startDate || !form.reason.trim()}
                className="flex-1 py-3 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Review
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- STEP 3: REVIEW --- */}
      {step === 3 && typeInfo && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 shadow-sm animate-in slide-in-from-right-4 duration-300">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Review Your Request</h3>
          
          <div className="space-y-4 text-sm bg-gray-50 p-6 rounded-xl border border-gray-100 mb-8">
            {[
              ['Request Type', typeInfo.title],
              ['Start Date', form.startDate],
              ['End Date', form.endDate || '—'],
              ['Priority', form.priority],
              ['Reason', form.reason],
              ['Will be routed to', typeInfo.routingPreview],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-col sm:flex-row sm:justify-between py-2 border-b border-gray-200 last:border-0">
                <span className="text-gray-500 font-medium mb-1 sm:mb-0">{label}</span>
                <span className="text-gray-900 font-semibold sm:text-right max-w-sm">{value}</span>
              </div>
            ))}
          </div>

          <div className="flex gap-4">
            <button 
              onClick={() => setStep(2)} 
              className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-700 font-semibold text-sm hover:bg-gray-200 transition-colors"
            >
              Back
            </button>
            <button 
              onClick={handleSubmit} 
              className="flex-1 py-3 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors shadow-sm"
            >
              Submit Request
            </button>
          </div>
        </div>
      )}
    </div>
  );
}