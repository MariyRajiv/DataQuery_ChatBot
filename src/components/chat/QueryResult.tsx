import React from 'react';
import { QueryResult as QueryResultType } from '../../utils/queryExecutor';
import { cn } from '../../utils/cn';
import { Table, Clock, AlertCircle } from 'lucide-react';

interface QueryResultProps {
  result: QueryResultType;
}

export const QueryResult: React.FC<QueryResultProps> = ({ result }) => {
  if (result.error) {
    return (
      <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900/30 dark:bg-red-900/10">
        <div className="flex items-center space-x-2 text-red-600 dark:text-red-400">
          <AlertCircle className="h-4 w-4" />
          <span className="font-mono text-xs font-bold uppercase tracking-wider">Execution Error</span>
        </div>
        <p className="mt-2 font-mono text-xs text-red-500 dark:text-red-300">{result.error}</p>
      </div>
    );
  }

  if (result.rows.length === 0) {
    return (
      <div className="mt-4 rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="flex items-center space-x-2 text-zinc-500">
          <Table className="h-4 w-4" />
          <span className="font-mono text-xs font-bold uppercase tracking-wider">Empty Result Set</span>
        </div>
        <p className="mt-2 font-mono text-xs text-zinc-400">Query executed successfully but returned no rows.</p>
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-2">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center space-x-2 text-zinc-500">
          <Table className="h-4 w-4" />
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider">
            {result.rows.length} {result.rows.length === 1 ? 'row' : 'rows'} returned
          </span>
        </div>
        <div className="flex items-center space-x-2 text-zinc-400">
          <Clock className="h-3 w-3" />
          <span className="font-mono text-[10px] uppercase tracking-wider">{result.executionTime}ms</span>
        </div>
      </div>
      
      <div className="overflow-hidden rounded-lg border border-zinc-200 bg-[var(--bg-main)] dark:border-zinc-800">
        <div className="max-h-80 overflow-auto">
          <table className="w-full border-collapse text-left font-mono text-[11px]">
            <thead className="sticky top-0 z-10 bg-zinc-50 dark:bg-zinc-900">
              <tr>
                {result.columns.map((col) => (
                  <th 
                    key={col} 
                    className="border-b border-zinc-200 px-3 py-2 font-bold text-zinc-500 uppercase tracking-tighter dark:border-zinc-800"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {result.rows.map((row, i) => (
                <tr key={i} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50">
                  {result.columns.map((col) => (
                    <td key={col} className="whitespace-nowrap px-3 py-2 text-zinc-700 dark:text-zinc-300">
                      {typeof row[col] === 'object' ? JSON.stringify(row[col]) : String(row[col])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
