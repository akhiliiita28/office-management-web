import { Check } from 'lucide-react';

export default function FormStepper({ steps, currentStep }) {
  return (
    <div className="flex items-center w-full mb-8">
      {steps.map((step, index) => {
        const stepNum = index + 1;
        const isActive = currentStep === stepNum;
        const isCompleted = currentStep > stepNum;

        return (
          <div key={step} className="flex items-center flex-1 last:flex-none">
            <div className="flex items-center gap-3">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                    : isCompleted
                    ? 'bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400'
                    : 'bg-gray-100 text-gray-500 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {isCompleted ? <Check className="w-4 h-4" /> : stepNum}
              </div>
              <span
                className={`text-sm font-semibold hidden sm:block ${
                  isActive || isCompleted
                    ? 'text-gray-900 dark:text-white'
                    : 'text-gray-400 dark:text-slate-500'
                }`}
              >
                {step}
              </span>
            </div>
            
            {/* Connecting Line */}
            {index < steps.length - 1 && (
              <div className="flex-1 px-4">
                <div 
                  className={`h-[2px] w-full rounded-full transition-colors ${
                    isCompleted ? 'bg-blue-600' : 'bg-gray-200 dark:bg-slate-700'
                  }`}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}