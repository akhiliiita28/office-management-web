import { Search } from 'lucide-react';

export default function SAFilterBar({
  placeholder = 'Search...',
  filters,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col gap-4 rounded-xl border border-gray-200 bg-card p-2 shadow-sm dark:border-slate-700 md:flex-row ${className}`}
    >
      <div className="relative flex-1 px-2">
        <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder={placeholder}
          className="w-full bg-transparent py-2 pl-9 pr-4 text-sm text-foreground focus:outline-none"
        />
      </div>
      {filters && (
        <div className="flex flex-wrap gap-2 py-1 pr-2 md:border-l md:border-gray-200 md:pl-4 dark:md:border-slate-700">
          {filters}
        </div>
      )}
    </div>
  );
}

export function SAFilterSelect({ children, className = '' }) {
  return (
    <select
      className={`rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-sm text-foreground outline-none dark:border-slate-700 dark:bg-slate-800 ${className}`}
    >
      {children}
    </select>
  );
}
