const statStyles = {
  blue: {
    icon: 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400',
    ring: 'from-blue-500/20',
  },
  emerald: {
    icon: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
    ring: 'from-emerald-500/20',
  },
  amber: {
    icon: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
    ring: 'from-amber-500/20',
  },
  purple: {
    icon: 'bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400',
    ring: 'from-purple-500/20',
  },
  rose: {
    icon: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400',
    ring: 'from-rose-500/20',
  },
};

export default function SAStatCard({
  title,
  value,
  subtext,
  icon: Icon,
  color = 'blue',
  trendText,
  trendUp = true,
  trendLabel = 'vs last month',
}) {
  const styles = statStyles[color] ?? statStyles.blue;

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-gray-200/80 bg-card p-5 shadow-sm shadow-slate-200/60 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:shadow-black/10">
      <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${styles.ring} to-transparent`} />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-muted-foreground">{title}</p>
          <h3 className="mt-3 text-3xl font-bold tracking-tight text-foreground">{value}</h3>
        </div>
        <div className={`rounded-xl p-2.5 transition-transform duration-200 group-hover:scale-105 ${styles.icon}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {subtext && <p className="mt-2 text-xs text-muted-foreground">{subtext}</p>}
      {trendText && (
        <div className="mt-4 flex items-center gap-2 text-xs">
          <span className={`font-bold ${trendUp ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
            {trendUp ? '↗' : '↘'} {trendText}
          </span>
          {trendLabel && <span className="text-muted-foreground">{trendLabel}</span>}
        </div>
      )}
    </div>
  );
}
