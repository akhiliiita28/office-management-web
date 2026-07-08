import  React,{ useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';

export default function DataTable({ columns, data, stickyFirstColumn = false }) {
  const [expandedRows, setExpandedRows] = useState([]);

  const toggleRow = (rowIndex) => {
    setExpandedRows(prev => 
      prev.includes(rowIndex) ? prev.filter(id => id !== rowIndex) : [...prev, rowIndex]
    );
  };

  return (
    <div className="flex flex-col rounded-xl border border-gray-200 bg-card shadow-sm transition-colors dark:border-slate-700">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="border-b border-gray-200 bg-gray-50 text-muted-foreground transition-colors dark:border-slate-700 dark:bg-slate-800/50">
            <tr>
              {columns.map((col, idx) => (
                <th
                  key={idx}
                  className={`whitespace-nowrap px-6 py-4 font-semibold ${stickyFirstColumn && idx === 0 ? 'sticky left-0 z-10 bg-gray-50 dark:bg-slate-800/50' : ''}`}
                >
                  {col.label}
                </th>
              ))}
              {/* Extra header column for the expand chevron if any row has expandable data */}
              {data.some(d => d.expandedContent) && <th className="px-6 py-4"></th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-slate-700/50">
            {data.map((row, rowIndex) => {
              const isExpanded = expandedRows.includes(rowIndex);
              const hasExpandedContent = !!row.expandedContent;

              return (
                <React.Fragment key={rowIndex}>
                  <tr 
                    onClick={() => hasExpandedContent && toggleRow(rowIndex)}
                    className={`transition-colors group ${hasExpandedContent ? 'cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800/50' : 'hover:bg-gray-50 dark:hover:bg-slate-800/50'} ${isExpanded ? 'bg-blue-50/50 dark:bg-slate-800/30' : ''}`}
                  >
                    {columns.map((col, colIndex) => (
                      <td
                        key={colIndex}
                        className={`px-6 py-4 text-foreground ${stickyFirstColumn && colIndex === 0 ? `sticky left-0 z-10 ${isExpanded ? 'bg-blue-50/50 dark:bg-slate-800/30' : 'bg-card group-hover:bg-gray-50 dark:group-hover:bg-slate-800/50'}` : ''}`}
                      >
                        {row[col.key]}
                      </td>
                    ))}
                    {data.some(d => d.expandedContent) && (
                      <td className="px-6 py-4 text-right">
                        {hasExpandedContent && (
                          <button className="text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors p-1 rounded hover:bg-gray-100 dark:hover:bg-slate-700">
                            {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                  
                  {/* Expanded Content Drawer */}
                  {isExpanded && hasExpandedContent && (
                    <tr className="bg-gray-50 dark:bg-slate-800/40 border-b border-gray-100 dark:border-slate-700/50">
                      <td colSpan={columns.length + 1} className="px-6 py-4">
                        {row.expandedContent}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      
      {/* Pagination Footer */}
      <div className="p-4 border-t border-gray-100 dark:border-slate-700 flex items-center justify-between text-sm text-gray-500 dark:text-slate-400">
        <span>Showing {data.length} records</span>
        <div className="flex gap-1">
          {[1, 2, 3].map(page => (
            <button key={page} className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors ${page === 1 ? 'bg-blue-600 text-white dark:bg-blue-500' : 'hover:bg-gray-100 dark:hover:bg-slate-700'}`}>
              {page}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}