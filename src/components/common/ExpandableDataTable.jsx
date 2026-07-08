import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

export default function ExpandableDataTable({ columns, data }) {
  const [expandedRows, setExpandedRows] = useState(new Set());

  const toggleRow = (id) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) newExpanded.delete(id);
    else newExpanded.add(id);
    setExpandedRows(newExpanded);
  };

  return (
    <div className="bg-white dark:bg-[#1e293b] border border-gray-200 dark:border-slate-700 rounded-xl shadow-sm overflow-hidden transition-colors">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-200 dark:border-slate-700 text-gray-500 dark:text-slate-400">
            <tr>
              {columns.map((col, idx) => (
                <th key={idx} className="px-6 py-4 font-semibold whitespace-nowrap">{col.label}</th>
              ))}
              <th className="px-6 py-4"></th> 
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-slate-700/50">
            {data.map((row) => {
              const isExpanded = expandedRows.has(row.id);
              return (
                <React.Fragment key={row.id}>
                  <tr 
                    onClick={() => toggleRow(row.id)}
                    className={`cursor-pointer transition-colors ${isExpanded ? 'bg-blue-50/50 dark:bg-blue-900/10' : 'hover:bg-gray-50 dark:hover:bg-slate-800/50'}`}
                  >
                    {columns.map((col, colIndex) => (
                      <td key={colIndex} className="px-6 py-4 text-gray-900 dark:text-slate-200">
                        {row[col.key]}
                      </td>
                    ))}
                    <td className="px-6 py-4 text-right text-gray-400 dark:text-slate-500">
                      {isExpanded ? <ChevronUp className="w-4 h-4 inline-block text-blue-600" /> : <ChevronDown className="w-4 h-4 inline-block" />}
                    </td>
                  </tr>
                  {/* Expanded Content Area */}
                  {isExpanded && (
                    <tr className="bg-gray-50 dark:bg-slate-800/30 border-b border-gray-100 dark:border-slate-700/50">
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
      <div className="p-4 border-t border-gray-100 dark:border-slate-700 flex justify-between text-sm text-gray-500 dark:text-slate-400">
        <span>Showing {data.length} events</span>
        <div className="flex gap-1">
          <button className="w-8 h-8 rounded-md bg-blue-600 text-white flex items-center justify-center">1</button>
          <button className="w-8 h-8 rounded-md hover:bg-gray-100 dark:hover:bg-slate-700 flex items-center justify-center">2</button>
        </div>
      </div>
    </div>
  );
}