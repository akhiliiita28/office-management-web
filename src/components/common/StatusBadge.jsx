// export default function StatusBadge({ status }) {
//   const getStyles = (status) => {
//     const s = status.toLowerCase();
//     if (s.includes('approved') || s.includes('active')) 
//       return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20';
//     if (s.includes('rejected') || s.includes('overdue')) 
//       return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20';
//     if (s.includes('pending hr') || s.includes('on leave')) 
//       return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20';
//     if (s.includes('pending manager') || s.includes('wfh')) 
//       return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20';
    
//     // Default (Normal priority, etc)
//     return 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-slate-700/50 dark:text-slate-300 dark:border-slate-600';
//   };

//   return (
//     <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border ${getStyles(status)}`}>
//       <span className="w-1.5 h-1.5 rounded-full bg-current opacity-75"></span>
//       {status}
//     </span>
//   );
// }

export default function StatusBadge({ label, variant = 'neutral' }) {
  const styles = {
    success: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30',
    warning: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400 border-amber-200 dark:border-amber-500/30',
    danger: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400 border-rose-200 dark:border-rose-500/30',
    info: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400 border-blue-200 dark:border-blue-500/30',
    neutral: 'bg-gray-100 text-gray-700 dark:bg-slate-700 dark:text-slate-300 border-gray-200 dark:border-slate-600',
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${styles[variant]}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${styles[variant].split(' ')[1].replace('text-', 'bg-')} dark:${styles[variant].match(/dark:text-(\w+-\d+)/)?.[1].replace('text-', 'bg-') || 'bg-slate-400'}`}></span>
      {label}
    </span>
  );
}