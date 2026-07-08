import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatsCard({ title, value, subtext, icon: Icon, trend, trendValue }) {
  const isPositive = trend === 'up';
  const isNegative = trend === 'down';

  return (
    <div className="bg-white dark:bg-[#1e293b] p-5 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm transition-colors relative overflow-hidden group">
      <div className="flex justify-between items-start mb-4">
        <div className="p-2.5 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-lg group-hover:scale-110 transition-transform">
          <Icon className="w-5 h-5" />
        </div>
        
        {trendValue && (
          <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-md 
            ${isPositive ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10' : ''}
            ${isNegative ? 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10' : ''}
          `}>
            {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {trendValue}
          </div>
        )}
      </div>
      
      <div>
        <h3 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">{value}</h3>
        <p className="text-sm font-semibold text-gray-700 dark:text-slate-300 mt-1">{title}</p>
        <p className="text-xs text-gray-500 dark:text-slate-500 mt-0.5">{subtext}</p>
      </div>
    </div>
  );
}