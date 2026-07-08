export default function ChartCard({
  title,
  subtitle,
  children,
  footer,
  action,
  className = '',
  contentClassName = '',
}) {
  return (
    <div className={`bg-white/95 dark:bg-[#1e293b] border border-gray-200/80 dark:border-slate-700 rounded-2xl shadow-sm shadow-slate-200/60 dark:shadow-black/10 flex flex-col h-full transition-colors overflow-hidden ${className}`}>
      <div className="p-5 sm:p-6 pb-3 shrink-0 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-gray-900 dark:text-white">{title}</h3>
          {subtitle && <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">{subtitle}</p>}
        </div>
        {action}
      </div>

      <div className={`px-4 sm:px-6 pb-5 pt-2 flex-1 min-h-0 w-full ${contentClassName}`}>
        {children}
      </div>

      {footer && (
        <div className="px-6 py-3 bg-emerald-50/50 dark:bg-emerald-500/5 border-t border-emerald-100 dark:border-emerald-500/10 text-xs font-medium text-emerald-600 dark:text-emerald-400 shrink-0">
          {footer}
        </div>
      )}
    </div>
  );
}
