export default function AlertBanner({ type = 'info', icon: Icon, children }) {
  const styles = {
    info: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20',
  };

  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-medium transition-colors ${styles[type]}`}>
      {Icon && <Icon className="w-5 h-5 shrink-0" />}
      <div className="flex-1">{children}</div>
    </div>
  );
}